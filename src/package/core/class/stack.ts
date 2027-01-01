import { effectOwner } from '@/game-data/effects/engine/helper/random';
import { Player, type CardArrayKeys } from './Player';
import type { Core } from '../index';
import type { CatalogWithHandler } from '@/game-data/factory';
import master from '@/game-data/catalog';
import { Card, Intercept, Unit } from './card';
import { Effect, System } from '@/game-data/effects';
import { Color } from '@/submodule/suit/constant/color';
import type { StackWithCard } from '@/game-data/effects/schema/types';
import { Parry, type EffectResolution } from './parry';
import type { GameEvent } from '@/game-data/effects/schema/events';
import { createMessage } from '@/submodule/suit/types';
import { nanoid } from 'nanoid';
import { completeGame } from '@/package/core/operations/game-flow';
import { Terminate } from '@/package/core/class/terminate';

interface IStack {
  /**
   * @param type そのStackのタイプを示す
   */
  type: GameEvent;
  /**
   * @param source そのStackを発生させたカードを示す。例えば召喚操作の場合、召喚したPlayerが指定される。破壊効果の場合は、その効果を発動したUnitが指定される。
   */
  source: Card | Player;
  /**
   * @param target そのStackによって影響を受ける対象を示す。例えば召喚操作の場合、召喚されたUnitが指定される。破壊効果の場合は、破壊されたUnitが指定される。
   */
  target?: Card | Player;
  /**
   * @param parent そのStackが発生した契機の親にあたる。例えば召喚効果によって相手を破壊するStackが発生した場合、親が召喚スタック、子が破壊スタックとなる。
   */
  parent?: Stack;
  /**
   * @param parent あるStackが発生した際、その解決途中に新規で発生したスタックに当たる。例えば召喚効果によって相手を破壊するStackが発生した場合、親が召喚スタック、子が破壊スタックとなる。
   * 子はいくつでも持つことが出来るが、同時に発生しない限り兄弟は持たない。
   * つまり「全体を破壊する」効果であれば、破壊スタックは兄弟になりえるが、破壊によって発生した新スタック(例: 《ミイラくん》によるハンデス)は兄弟ではなく子になる。
   */
  children: Stack[];
  core: Core;
  option?: StackOption;
}

type StackOption =
  | {
      // 破壊
      type: 'break';
      cause: 'effect' | 'battle' | 'damage' | 'death' | 'system';
    }
  | {
      type: 'bounce';
      location: 'hand' | 'deck' | 'trigger';
    }
  | {
      // ダメージ
      type: 'damage';
      cause: 'effect' | 'battle';
      value: number;
    }
  | {
      // CP増減
      type: 'cp';
      value: number;
      /** 記録用の実変化量。カードの発動判定には要求量の value を使う。 */
      actualDiff: number;
    }
  | {
      type: 'lv';
      value: number;
    }
  | {
      type: 'purple';
      value: number;
      /** 記録用の実変化量。カードの発動判定には要求量の value を使う。 */
      actualDiff: number;
    };

export class Stack implements IStack {
  id: string;
  type: GameEvent;
  source: Card | Player;
  target?: Card | Player;
  parent: undefined | Stack;
  children: Stack[];
  core: Core;
  processing: Card | undefined;
  option?: StackOption;
  /**
   * Stack 生成時点での source の generation。source が Card でない場合は undefined
   * 解決時点で source が同一個体のままかを判定するために用いる (EffectHelper.presence)
   */
  readonly sourceGeneration: number | undefined;
  /**
   * Stack 生成時点での target の generation。target が Card でない場合は undefined
   * 解決時点で target が同一個体のままかを判定するために用いる (EffectHelper.presence)
   */
  readonly targetGeneration: number | undefined;

  private readonly resolution: EffectResolution;

  constructor({
    type,
    source,
    target,
    parent,
    core,
    option,
    resolution,
  }: Omit<IStack, 'children'> & { resolution?: EffectResolution }) {
    this.resolution = resolution ?? parent?.resolution ?? {};
    this.id = nanoid(10);
    this.type = type;
    this.source = source;
    this.target = target;
    this.sourceGeneration = source instanceof Card ? source.generation : undefined;
    this.targetGeneration = target instanceof Card ? target.generation : undefined;
    this.parent = parent;
    this.children = [];
    this.core = core;
    this.option = option;
  }

  /**
   * スタックの効果を処理する
   * ターンプレイヤーのカード、非ターンプレイヤーのカードの順に処理する
   * @param core ゲームのコアインスタンス
   */
  async resolve(core: Core, onlySelfResolve: boolean = false): Promise<void> {
    // Log
    if (!this.type.startsWith('_'))
      console.log(
        '[stack.resolve] Room: %s | event: %s | source: %s | target: %s',
        core.room.id,
        this.type,
        this.source instanceof Card ? this.source.catalog.name : this.source.id,
        this.target instanceof Card ? this.target.catalog.name : this.target?.id
      );

    // ターンプレイヤーを取得
    const turnPlayer = core.getTurnPlayer();
    const nonTurnPlayer = core.players.find(p => p.id !== turnPlayer.id);

    // 対象のイベントが発生した時点でフィールドに存在していなかったユニットは除外する
    const field = {
      turnPlayer: [...turnPlayer.field],
      nonTurnPlayer: [...(nonTurnPlayer?.field ?? [])],
    };

    if (this.type === 'overclock') {
      if (
        this.target instanceof Unit &&
        this.target.lv === 3 &&
        !this.target.overclocked &&
        this.target.owner.field.some(unit => unit.id === this.target?.id)
      ) {
        this.target.overclocked = true;
        this.target.active = true;
        this.target.delta = this.target.delta.filter(
          delta => !(delta.effect.type === 'keyword' && delta.effect.name === '行動制限')
        );
        core.room.soundEffect('clock-up-field');
        core.room.soundEffect('reboot');
        core.room.visualEffect({
          effect: 'status',
          type: 'overclock',
          unitId: this.target.id,
          value: 3,
        });
        core.room.sync();
      } else {
        // NOTE: Effect.clock()で onClockup効果解決後に対象のユニットがフィールドを去った or レベルが下がる場合がある
        return;
      }
    }

    // まず イベントに起因するカードの効果を処理
    switch (this.type) {
      // 効果を発生させた側のチェックをする場合
      case 'playerAttack': {
        if (this.source instanceof Unit && !this.source.hasKeyword('沈黙')) {
          await this.processCardEffect(this.source, core, 'Self');
          this.processFieldEffect(); // fireld-effect
          await this.resolveChild(core);
        }
        break;
      }

      // ジョーカー効果の場合
      case 'joker': {
        if (this.target instanceof Card) {
          await this.processCardEffect(this.target, core, 'Self');
          this.processFieldEffect(); // field-effect
          await this.resolveChild(core);
        }
        break;
      }

      // 両方のチェックをする場合
      case 'battle': {
        if (this.source instanceof Unit && this.target instanceof Unit) {
          const targets = [this.source, this.target];
          for (const target of targets) {
            // ユニットが破壊されている場合、resolve自体を中断する
            if (!target.owner.field.some(unit => unit.id === target.id)) return;
            if (target instanceof Unit && !target.hasKeyword('沈黙')) {
              await this.processCardEffect(target, core, 'Self');
              this.processFieldEffect(); //field-effect
              await this.resolveChild(core);
            }
          }
        } else {
          throw new Error('ユニット同士でないものが戦闘しています');
        }
        break;
      }

      // 効果の影響を受けた側のチェックをする場合
      default: {
        if (this.target instanceof Unit && !this.target.hasKeyword('沈黙')) {
          await this.processCardEffect(this.target, core, 'Self');
          this.processFieldEffect(); // field-effect
          await this.resolveChild(core);
        }
        break;
      }
    }

    // ハンデスなど、1度に複数回のイベントが発火する可能性のあるStackについては return する
    if (onlySelfResolve) return;

    // ターンプレイヤーのフィールド上のカードを処理
    for (const unit of field.turnPlayer) {
      if (!turnPlayer.field.find(u => u.id === unit.id) || unit.hasKeyword('沈黙')) continue;
      await this.processCardEffect(unit, core);
      this.processFieldEffect(); // field-effect
      await this.resolveChild(core);
    }

    // 非ターンプレイヤーのフィールド上のカードを処理
    if (nonTurnPlayer) {
      for (const unit of field.nonTurnPlayer) {
        if (!nonTurnPlayer.field.find(u => u.id === unit.id) || unit.hasKeyword('沈黙')) continue;
        await this.processCardEffect(unit, core);
        this.processFieldEffect(); // field-effect
        await this.resolveChild(core);
      }
    }

    // NOTE: 現在のところ 捨札中で効果が発動するカードは turnStart と turnEnd のみ
    if (this.type === 'turnStart' || this.type === 'turnEnd') {
      // ターンプレイヤーの捨札のカードを処理
      for (const card of turnPlayer.trash) {
        await this.processCardEffect(card, core, 'InTrash');
        await this.resolveChild(core);
      }

      // 非ターンプレイヤーの捨札のカードを処理
      if (nonTurnPlayer)
        for (const card of nonTurnPlayer.trash) {
          await this.processCardEffect(card, core, 'InTrash');
          await this.resolveChild(core);
        }
    }

    // ターンプレイヤーのトリガーゾーン上のトリガーカードを処理
    let index = 0;
    let alreadyChecked: Card[] = [];
    while (alreadyChecked.length < turnPlayer.trigger.length) {
      const card = turnPlayer.trigger[index];
      if (card === undefined) {
        break;
      }

      const catalog = master.get(card?.catalogId);
      if (catalog === undefined) {
        throw new Error('不正なカードが指定されました');
      }

      if (catalog.type === 'trigger') {
        const result = await this.processTriggerCardEffect(card, core);
        await this.resolveChild(core);
        if (!result) {
          index++;
          alreadyChecked.push(card);
        }
      } else {
        index++;
        alreadyChecked.push(card);
        continue;
      }
    }

    // 非ターンプレイヤーのトリガーゾーン上のトリガーカードを処理
    index = 0;
    alreadyChecked = [];
    if (nonTurnPlayer)
      while (alreadyChecked.length < nonTurnPlayer.trigger.length) {
        const card = nonTurnPlayer.trigger[index];
        if (card === undefined) {
          break;
        }

        const catalog = master.get(card?.catalogId);
        if (catalog === undefined) {
          throw new Error('不正なカードが指定されました');
        }

        if (catalog.type === 'trigger') {
          this.processing = card;
          const result = await this.processTriggerCardEffect(card, core);
          this.processing = undefined;
          await this.resolveChild(core);
          if (!result) {
            index++;
            alreadyChecked.push(card);
          }
        } else {
          index++;
          alreadyChecked.push(card);
          continue;
        }
      }

    // トリガーゾーン上のインターセプトカードを処理
    let canceled = 0;
    const player: Player[] = [turnPlayer, nonTurnPlayer].filter(p => p !== undefined);
    index = 0;
    do {
      const targetPlayer = player[index % player.length];
      if (targetPlayer && (await this.processUserInterceptInteract(core, targetPlayer))) {
        canceled += 1;
      } else {
        canceled = 0;
      }
      await this.resolveChild(core);
      index++;
    } while (canceled < player.length);

    // deltaを更新
    // 寿命カウンタ系は core 側でチェックされる
    [
      ...turnPlayer.field,
      ...turnPlayer.hand,
      ...turnPlayer.trigger,
      ...(nonTurnPlayer?.field ?? []),
      ...(nonTurnPlayer?.hand ?? []),
      ...(nonTurnPlayer?.trigger ?? []),
    ].forEach(card => {
      this.processing = card;
      const wounded = card instanceof Unit && card.hasKeyword('呪傷') && this.type === 'turnEnd';
      card.delta = card.delta.filter(
        delta =>
          (wounded && delta.effect.type === 'damage') ||
          // oxlint-disable-next-line no-unsafe-type-assertion
          !delta.checkExpire(this as StackWithCard) ||
          delta.effect.type === 'death' ||
          delta.effect.type === 'life'
      );
      this.processing = undefined;
    });

    // フィールド効果が解決するまで呼び出し
    await this.recursiveResolveFieldEffect(core);

    // 勝敗をチェック
    const loser = core.players.filter(player => player.life.current <= 0);
    if (loser.length > 0) {
      const winner = core.players.find(player => player.life.current > 0);
      await completeGame(core, winner?.id, 'damage');
      throw new Terminate('game-set');
    }

    // Log
    if (!this.type.startsWith('_'))
      console.log(
        '[stack.resolve] Finished. Room: %s | event: %s | source: %s | target: %s',
        core.room.id,
        this.type,
        this.source instanceof Card ? this.source.catalog.name : this.source.id,
        this.target instanceof Card ? this.target.catalog.name : this.target?.id
      );

    core.room.sync();
  }

  private async recursiveResolveFieldEffect(core: Core): Promise<void> {
    this.processFieldEffect();
    const hadChildren = this.children.length > 0;
    await this.resolveChild(core);
    if (hadChildren) await this.recursiveResolveFieldEffect(core);
  }

  private async resolveChild(core: Core): Promise<void> {
    // 同一のイベントが同時に発生した時、複数回のイベント検知を行わない種別を列挙
    const isPreventDuplicateEventHandling = (stack: Stack) => {
      switch (stack.type) {
        case 'handes':
        case 'damage':
        case 'lost':
          return true;
        default:
          return false;
      }
    };

    if (this.children.length > 0) {
      console.log('processing %d child stack(s) of %s stack', this.children.length, this.type);
      console.log(
        '=> ',
        this.children.map(stack => stack.type)
      );
    }

    // NOTE: ハンデスやダメージ検知など、同時に積まれたStackで複数回反応するのを避けるため、同一のイベントで同一の対象を取る場合は、Stack解決時に本スタック以外を反応させない。
    // (type, owner.id) の組み合わせでユニークなものを追跡
    const seen = new Set<string>();

    for (const child of this.children) {
      // target が Card の場合、owner.id を取得してユニーク判定
      const ownerId = child.target instanceof Card ? child.target.owner.id : undefined;
      const key = `${child.type}_${ownerId}`;

      if (ownerId === undefined || !seen.has(key) || !isPreventDuplicateEventHandling(child)) {
        // 最初のヒット: onlySelfResolve = false
        if (ownerId !== undefined) seen.add(key);
        await child.resolve(core, false);
      } else {
        // 2回目以降または: onlySelfResolve = true
        await child.resolve(core, true);
      }
    }

    // Stackによって移動が約束されたユニットを移動させる
    if (this.children.length > 0) await System.sleep(500);
    const isProcessed = this.children.map(stack => {
      const target = stack.target;
      if (target instanceof Unit && target.leaving && target.leaving.stackId === stack.id) {
        this.moveUnit(target, target.leaving.destination, stack.type);
        return true;
      }
    });

    this.children = [];
    if (isProcessed.includes(true)) {
      this.core.room.sync();
      await System.sleep(1000);
    }
  }

  private moveUnit(target: Unit, destination: CardArrayKeys, cause: GameEvent) {
    const owner = target.owner;
    const { max } = this.core.room.rule.player;
    // 同時に予約された移動も、1枚ずつ確定時の空き枠で判定する。
    switch (destination) {
      case 'trigger':
        if (owner.trigger.length >= max.trigger)
          destination = cause === 'delete' ? 'delete' : 'trash';
        break;
      case 'hand':
        if (owner.hand.length >= max.hand) destination = 'trash';
        break;
    }
    // ターゲットがフィールドに残留しているかチェック
    const isOnField = owner.field.some(unit => unit.id === target.id);

    // サウンドキーを得る
    const getSoundKey = () => {
      switch (destination) {
        case 'deck':
        case 'hand':
          return 'bounce';
        case 'delete':
          return 'deleted';
        case 'trash':
        case 'trigger':
        default:
          return 'leave';
      }
    };

    // destinationに送る
    if (isOnField) {
      console.log('%s を %s に移動', target.catalog.name, destination);
      this.core.room.soundEffect(getSoundKey());
      owner.field = owner.field.filter(unit => unit.id !== target.id);
      target.reset();

      if (destination !== 'hand' && destination !== 'trigger') target.delta = [];
      this.core.fieldEffectUnmount(target);

      // コピーまたはウィルスは移動させない (ゲームから除外)
      if (target.isCopy || target.catalog.species?.includes('ウィルス')) return;

      // フィールド以外で存在するコピー or ウィルス以外は、実際の転送先へ転送
      owner[destination].push(target);
    }
  }

  // パリィは以後の発動を止める。発動済みカードの消費・履歴・子スタックは通常通り解決する。
  private async activate(card: Card, effect: () => Promise<void>) {
    this.processing = card;
    try {
      await effectOwner.run(card.owner, effect);
    } catch (error) {
      if (!(error instanceof Parry)) throw error;
      this.resolution.parry = error;
    } finally {
      this.processing = undefined;
    }
  }

  /**
   * プレイヤーのインターセプト使用をチェックする
   * @param player 対象のプレイヤー
   * @returns プレイヤーがインターセプトの利用をキャンセルした場合か、利用できるカードがない場合にのみ true を返す
   */
  private async processUserInterceptInteract(core: Core, player: Player): Promise<boolean> {
    if (this.resolution.parry) return true;
    // 使用可能なカードを列挙
    const targets = player.trigger.filter((card): card is Intercept => {
      const checkerName = `check${this.type.charAt(0).toUpperCase() + this.type.slice(1)}`;
      const catalog = master.get(card.catalogId);
      if (!catalog) throw new Error('不正なカードが指定されました');

      // 使用者のフィールドに該当色のユニットが存在するか
      const isOnFieldSameColor =
        card.catalog.color === Color.NONE ||
        player.field.some(u => u.catalog.color === card.catalog.color);

      // CPが足りているか
      const isEnoughCP =
        card.catalog.cost +
          card.delta
            .map(delta => (delta.effect.type === 'cost' ? delta.effect.value : 0))
            .reduce((acc, cur) => acc + cur, 0) <=
        player.cp.current;

      // banned デルタがないか
      const hasBanned = card.delta.some(delta => delta.effect.type === 'banned');

      this.processing = card;

      return (
        card instanceof Intercept &&
        isOnFieldSameColor &&
        isEnoughCP &&
        !hasBanned &&
        (typeof catalog[checkerName] === 'function'
          ? catalog.type === 'intercept' && catalog[checkerName](this)
          : false)
      );
    });

    if (targets.length === 0) return true;

    // クライアントに送信して返事を待つ
    const [selected] = await System.prompt(this, player.id, {
      title: '入力受付中',
      type: 'intercept',
      items: targets,
    });

    if (selected) {
      const card = targets.find(c => c.id === selected);
      if (!card) throw new Error('対象がトリガーゾーンに存在しません');

      const effectHandler = `on${this.type.charAt(0).toUpperCase() + this.type.slice(1)}`;
      const catalog = master.get(card.catalogId);
      if (!catalog) throw new Error('不正なカードが指定されました');
      const handler = catalog[effectHandler];
      if (typeof handler === 'function') {
        // 効果実行前に通知
        core.room.visualEffect({
          effect: 'drive',
          image: card.imageUrl,
          player: card.owner.id,
          type: 'INTERCEPT',
        });

        // Intercept を使用した判定にする
        card.remain--;
        if (card.remain <= 0) {
          player.trigger = player.trigger.filter(c => c.id !== card.id);
          player.called.push(card);
        } else {
          card.revealed = true;
        }

        const cost =
          card.catalog.cost +
          card.delta
            .map(delta => (delta.effect.type === 'cost' ? delta.effect.value : 0))
            .reduce((acc, cur) => acc + cur, 0);
        player.cp.current -= Math.max(cost, 0);
        if (cost > 0) this.core.room.soundEffect('cp-consume');
        core.room.sync();

        await this.activate(card, () => handler(this));

        // card.reset() を呼び出すと 呼び出し時点でのLv情報が失われるので、interceptスタックの付加情報用に確保する
        const lv = card.lv;

        // 発動したインターセプトカードを捨札に送る
        if (card.remain <= 0) {
          // called 領域からカードが無くなっていない場合
          if (player.called.some(c => c.id === card.id)) {
            player.called = player.called.filter(c => c.id !== card.id);
            // 捨札に送るカードには Delta を残さない
            card.reset(true);
            player.trash.push(card);
          } else {
            card.reset();
          }
        }
        core.room.sync();

        // インターセプトカード発動スタックを積む
        // 履歴追加
        core.histories.push({
          card: card,
          action: 'drive',
          generation: card.generation,
        });
        this.addChildStack('intercept', player, card, { type: 'lv', value: lv });
        return false;
      }
    }

    return true;
  }

  /**
   * 個別のカードに対して、このスタックタイプに対応する効果を処理する
   * @param card 処理対象のカード
   * @param core ゲームのコアインスタンス
   */
  private async processCardEffect(card: Card, core: Core, suffix: string = ''): Promise<void> {
    if (this.resolution.parry) return;
    // カタログからこのスタックタイプに対応する効果関数名を生成
    // 例: type='drive' の場合、'onDrive'
    const handlerName = `on${this.type.charAt(0).toUpperCase() + this.type.slice(1) + suffix}`;

    // カタログからハンドラー関数を取得
    const effectHandler = card.catalog[handlerName];

    if (typeof effectHandler === 'function') {
      try {
        // 効果を実行
        await System.sleep(500);
        await this.activate(card, () => effectHandler(this));
        core.room.sync();
      } catch (error) {
        console.error(`Error processing effect ${handlerName} for card ${card.id}:`, error);
      }
    }
  }

  /**
   * トリガーゾーン上のカードを処理する
   * @param card 処理対象のカード
   * @param core ゲームのコアインスタンス
   */
  private async processTriggerCardEffect(card: Card, core: Core): Promise<boolean> {
    if (this.resolution.parry) return false;
    // IAtomはcatalogIdを持っていない可能性があるのでチェック
    const catalogId = card.catalogId;
    if (!catalogId) return false;

    // カードのカタログデータを取得
    const cardCatalog: CatalogWithHandler | undefined = master.get(catalogId);
    if (!cardCatalog) return false;

    // Banされていないか
    if (card.delta.some(delta => delta.effect.type === 'banned')) return false;

    // カタログからこのスタックタイプに対応する効果関数名を生成
    // 例: type='drive' の場合、'onDrive'
    const checkerName = `check${this.type.charAt(0).toUpperCase() + this.type.slice(1)}`;
    const handlerName = `on${this.type.charAt(0).toUpperCase() + this.type.slice(1)}`;

    // カタログからハンドラー関数を取得
    const effectChecker = cardCatalog[checkerName];
    const effectHandler = cardCatalog[handlerName];

    if (typeof effectChecker === 'function' && typeof effectHandler === 'function') {
      try {
        // 効果チェックを実行
        this.processing = card;
        const check: boolean = await effectChecker(this);
        this.processing = undefined;

        // 効果実行後に通知
        core.room.broadcastToAll(
          createMessage({
            action: {
              type: 'debug',
              handler: 'client',
            },
            payload: {
              type: 'DebugPrint',
              message: {
                stackId: this.id,
                card: master.get(card.catalogId)?.name,
                effectType: this.type,
                state: check ? 'call' : 'through',
              },
            },
          })
        );

        // 効果を呼び出せる状況であれば呼び出す
        if (check) {
          // トリガーゾーンからカードを取り除く
          const owner = card.owner;
          owner.trigger = owner.trigger.filter(c => c.id !== card.id);
          owner.called.push(card);
          core.room.sync();

          // 効果実行前に通知
          core.room.visualEffect({
            effect: 'drive',
            image: card.imageUrl,
            player: owner.id,
            type: 'TRIGGER',
          });

          // 呼び出す
          await this.activate(card, () => effectHandler(this));

          // 発動したトリガーカードを捨札に送る
          const lv = card.lv;
          card.reset(true);
          owner.called = owner.called.filter(c => c.id !== card.id);
          owner.trash.push(card);

          // トリガーカード発動スタックを積む
          // 履歴追加
          core.histories.push({
            card: card,
            action: 'drive',
            generation: card.generation,
          });
          this.addChildStack('trigger', owner, card, { type: 'lv', value: lv });
        }
        core.room.sync();
        return check;
      } catch (error) {
        if (error instanceof Parry) throw error;
        console.error(`Error processing effect ${handlerName} for card ${card.id}:`, error);
      }
    }

    return false;
  }

  /**
   * 新しい子スタックを作成して追加する
   * @param type スタックのタイプ
   * @param source 効果の発生源
   * @param target 効果の対象
   * @returns 作成されたスタック
   */
  addChildStack(
    type: GameEvent,
    source: Card | Player,
    target?: Card | Player,
    option?: StackOption
  ): Stack {
    const childStack = new Stack({
      type,
      source,
      target,
      parent: this,
      core: this.core,
      option,
    });

    this.children.push(childStack);
    return childStack;
  }

  private processFieldEffect() {
    /*
    const target = this.target instanceof Card ? this.target.catalog.name : '?';
    const source = this.source instanceof Card ? this.source.catalog.name : '?';
    console.log('%s -> %s による %s の発生で、フィールド効果呼び出し', source, target, this.type);
    */
    this.core.players
      .flatMap(player => player.field)
      .forEach(unit => {
        if (
          'fieldEffect' in unit.catalog &&
          typeof unit.catalog.fieldEffect === 'function' &&
          !unit.hasKeyword('沈黙')
        ) {
          this.processing = unit;
          unit.catalog.fieldEffect(this);
          this.processing = undefined;
        }

        // フィールド効果による dynamic-bp を計算
        unit.delta.forEach(delta => {
          if (delta.effect.type === 'dynamic-bp') {
            delta.effect.diff = delta.calculator?.(unit) ?? 0;
          }
        });

        // このフィールド効果による影響を確認
        this.breakCheck(unit);
      });

    this.core.players
      .flatMap(player => [...player.hand, ...player.trigger])
      .forEach(card => {
        if ('handEffect' in card.catalog && typeof card.catalog.handEffect === 'function') {
          card.catalog.handEffect(this.core, card);
        }

        // 手札効果による dynamic-cost を計算
        card.delta.forEach(delta => {
          if (delta.effect.type === 'dynamic-cost') {
            delta.effect.diff = delta.calculator?.(card) ?? 0;
          }
        });
      });

    this.core.room.sync(true);
  }

  private breakCheck(effector: Unit) {
    this.core.players
      .flatMap(player => player.field)
      .forEach(unit => {
        if (unit.currentBP <= 0 && !unit.leaving) Effect.break(this, effector, unit, 'effect');
      });
  }
}
