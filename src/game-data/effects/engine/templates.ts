import type { Player } from '@/package/core/class/Player';
import type { Stack } from '@/package/core/class/stack';
import type { Core } from '@/package/core';
import { System } from './system';
import { EffectHelper } from './helper';
import { Effect } from './effect';
import { PermanentEffect } from './permanent';
import { Card, Unit } from '@/package/core/class/card';
import type { StackWithCard } from '../schema/types';
import { Delta } from '@/package/core/class/delta';
import type { Catalog } from '@/submodule/suit/types';
import type { Species } from '@/submodule/suit/types/game/card/species';

interface ReinforcementMatcher {
  color?: number;
  species?: Species;
  type?: Omit<Catalog['type'], 'joker'>[];
}

export class EffectTemplate {
  /** ダメージブレイク：相手の行動済ユニット1体にダメージを与える。 */
  static async damageBreak(stack: StackWithCard<Unit>, amount: number): Promise<void> {
    const self = stack.processing;
    const filter = (unit: Unit) =>
      unit.owner.id === self.owner.opponent.id && !unit.active && !unit.leaving;
    if (!EffectHelper.isUnitSelectable(stack.core, filter, self.owner)) return;

    await System.show(stack, 'ダメージブレイク', `行動済ユニットに${amount}ダメージ`);
    const [target] = await EffectHelper.pickUnit(stack, self.owner, filter, '行動済ユニットを選択');
    Effect.damage(stack, self, target, amount);
  }

  /** ウェイト：相手のユニット1体の行動権を消費する。 */
  static async wait(stack: StackWithCard<Unit>): Promise<void> {
    const self = stack.processing;
    if (!EffectHelper.isUnitSelectable(stack.core, 'opponents', self.owner)) return;

    await System.show(stack, 'ウェイト', '行動権を消費');
    const [target] = await EffectHelper.pickUnit(
      stack,
      self.owner,
      'opponents',
      '行動権を消費するユニットを選択'
    );
    Effect.activate(stack, self, target, false);
  }

  static draw(player: Player, core: Core): Card | void {
    const { action } = player.draw() ?? {};

    if (action?.source instanceof Card) {
      core.room.soundEffect('draw');
      return action.source;
    }
  }

  /**
   * [リバイブ]効果
   * @param count 回収する枚数
   */
  static async revive(stack: StackWithCard, count: number = 1): Promise<void> {
    // 召喚者特定
    const driver = stack.processing.owner;

    if (!driver) return;

    // 召喚者の手札が上限に達している場合は何もしない
    if (driver?.hand === undefined || driver?.hand?.length >= stack.core.room.rule.player.max.hand)
      return;

    if ((driver?.trash ?? []).length === 0) return;

    const targets = await EffectHelper.selectCard(
      stack,
      driver,
      driver.trash,
      '手札に加えるカードを選択してください',
      count
    );

    targets.forEach(card => {
      Effect.move(stack, stack.processing, card, 'hand');
    });
  }

  /**
   * [援軍]効果
   * @param player ドローするプレイヤー
   * @param match サーチする条件
   * @returns ドローしたカード／ドローしなかった場合は undefined
   */
  static reinforcements(
    stack: Stack,
    player: Player,
    match: ReinforcementMatcher
  ): Card | undefined {
    // 召喚者の手札が上限に達している場合は何もしない
    if (player.hand === undefined || player.hand.length >= stack.core.room.rule.player.max.hand)
      return undefined;

    // 召喚者のデッキから条件に合致するカードを探す
    const target = player.deck.find(c => {
      // 色の一致
      const colorMatch = match.color ? c.catalog.color === match.color : true;
      // 種族の一致
      const speciesMatch = match.species ? c.catalog.species?.includes(match.species) : true;
      // タイプの一致
      const typeMatch = match.type ? match.type.includes(c.catalog.type) : true;

      return colorMatch && speciesMatch && typeMatch;
    });

    // targetを引き抜き、手札に加える
    if (target && stack.processing) {
      Effect.move(stack, stack.processing, target, 'hand');
      return target;
    }

    return undefined;
  }

  /** 援軍：指定種族のユニットをデッキからランダムに手札へ加える。 */
  static randomReinforcements(stack: StackWithCard, species: Species, count = 1): void {
    const self = stack.processing;
    const candidates = self.owner.deck.filter(
      card => card instanceof Unit && card.catalog.species?.includes(species)
    );
    for (const card of EffectHelper.random(candidates, count)) {
      Effect.move(stack, self, card, 'hand');
    }
  }

  /** サポーター：指定種族の味方のBPを継続的に上げる。fieldEffect から呼び出す。 */
  static supporter(stack: StackWithCard<Unit>, species: Species, bp: number): void {
    const self = stack.processing;
    PermanentEffect.mount(self, {
      targets: ['owns'],
      effectCode: `サポーター／${species}`,
      condition: unit => unit.catalog.species?.includes(species),
      effect: (unit, source) => {
        if (unit instanceof Unit) Effect.modifyBP(stack, self, unit, bp, { source });
      },
    });
  }

  /**
   * [武身転生]
   * @param stack
   * @param unit
   */
  static async reincarnate(stack: Stack, unit: Unit) {
    const hasFieldSpace = unit.owner.field.length <= 4;
    const targets = unit.owner.deck.filter(card => {
      return (
        card.catalog.species?.includes('武身') &&
        card.catalog.cost >= unit.catalog.cost &&
        card.catalog.cost <= unit.catalog.cost + 1
      );
    });
    const [target] = EffectHelper.random(targets);

    if (hasFieldSpace && targets.length > 0 && target instanceof Unit) {
      await System.show(
        stack,
        '武身転生',
        `コスト${unit.catalog.cost}以上${unit.catalog.cost + 1}以下の【武身】を【特殊召喚】\n自身をデッキに戻す`
      );
      await Effect.summon(stack, unit, target);
      await new Promise(resolve => setTimeout(resolve, 500));
      Effect.bounce(stack, unit, unit, 'deck');
    }
  }

  /**
   * 【ウィルス】を【特殊召喚】する
   * @param stack
   * @param player 対象のプレイヤー
   * @param virus ウィルスユニットのID
   * @example EffectTemplate.virusInject(stack, stack.processing.owner.opponent, 'ウィルス・炎')
   */
  static async virusInject(stack: StackWithCard, player: Player, virus: string) {
    // ウィルスを除くユニット数が5体未満
    if (EffectHelper.isVirusInjectable(player)) {
      // ウィルスを除外する
      if (player.field.some(unit => unit.catalog.species?.includes('ウィルス'))) {
        player.field = player.field.filter(unit => !unit.catalog.species?.includes('ウィルス'));
        stack.core.room.soundEffect('leave');
        await new Promise(resolve => setTimeout(resolve, 500));
      }

      // ウィルスを生成して特殊召喚
      const virusUnit = new Unit(player, virus);
      await Effect.summon(stack, stack.processing, virusUnit);
      virusUnit.delta.push(
        new Delta({ type: 'life' }, { event: 'turnEnd', count: 2, onlyForOwnersTurn: true })
      );
      Effect.keyword(stack, virusUnit, virusUnit, '攻撃禁止');
      Effect.keyword(stack, virusUnit, virusUnit, '防御禁止');
    }
  }
}
