import type { Message } from '@/submodule/suit/types/message/message';
import type { Player } from './class/Player';
import type { Room } from '../server/room/room';
import { Stack } from './class/stack';
import type { Card, Unit } from './class/card';

// Import operations
import * as effectHandler from './operations/effect-handler';
import * as stackResolver from './operations/stack-resolver';
import * as cardOperations from './operations/card-operations';
import * as battle from './operations/battle';
import * as gameFlow from './operations/game-flow';
import * as messageHandler from './operations/message-handler';
import { createHash } from 'node:crypto';
import { Rng, runWithRng } from './rng';

export interface History {
  card: Card;
  generation: number;
  action: 'drive' | 'boot' | 'joker';
}

export class Core {
  id: string;
  players: Player[];
  round: number = 0;
  turn: number = 0;
  firstPlayerIndex: number = 0;
  room: Room;
  stack: Stack[] = [];
  histories: History[];
  /** Core インスタンス固有の効果応答ハンドラマップ */
  effectResponses: Map<string, Function> = new Map();

  /** この試合の乱数。シードは setSeed で決める（既定は暗号論的乱数） */
  rng: Rng;
  #cardIdPrefix: string = '';
  #cardIdSeq: number = 0;

  constructor(room: Room, seed?: string) {
    this.id = crypto.randomUUID();
    this.rng = new Rng(seed);
    this.#resetCardIds();
    this.players = [];
    this.room = room;
    this.histories = [];
  }

  /** 試合のシード */
  get seed(): string {
    return this.rng.seed;
  }

  /**
   * シードを決め直す。プレイヤーが参加する前（デッキを作る前）に呼ぶこと。
   * 同じシード・同じデッキ・同じ操作なら、カードの ID と乱数の結果が同じになる
   */
  setSeed(seed: string): void {
    this.rng = new Rng(seed);
    this.#resetCardIds();
  }

  #resetCardIds(): void {
    // ID の接頭辞はシードから作る（別のシードの試合から復元したカードと ID がぶつからないように）。
    // 乱数の列とは別に作るので、ID から乱数の状態は分からない
    this.#cardIdPrefix = createHash('sha256')
      .update(`card-id:${this.rng.seed}`)
      .digest('hex')
      .slice(0, 6);
    this.#cardIdSeq = 0;
  }

  /** 新しいカードの ID（作った順の連番） */
  nextCardId(): string {
    return `${this.#cardIdPrefix}-${(this.#cardIdSeq++).toString(36)}`;
  }

  /** fn をこの試合の乱数の文脈で実行する（外から Core を動かすときはこれを通す） */
  run<T>(fn: () => T): T {
    return runWithRng(this.rng, fn);
  }

  entry(player: Player) {
    return this.run(() => this.#entry(player));
  }

  #entry(player: Player) {
    // 同じIDのプレイヤーが既に存在するか確認
    const existingPlayerIndex = this.players.findIndex(p => p.id === player.id);
    if (existingPlayerIndex >= 0) {
      console.log(`Player with ID ${player.id} already exists. Replacing.`);
      // 既存のプレイヤーを削除
      this.players.splice(existingPlayerIndex, 1);
    }
    // 新しいプレイヤーを追加
    this.players.push(player);
    this.room.broadcastToPlayer(player.id, {
      action: { type: 'operation', handler: 'client' },
      payload: { type: 'Operation', action: 'freeze' },
    });
    console.log('Player %s added in room %s', player.id, this.room.id);

    // 2人が揃ったら開始
    if (this.players.length >= 2) {
      // 先攻をランダムに決定 (0 or 1)
      this.firstPlayerIndex = this.rng.int(2);
      console.log(
        'First player decided: %s (index: %s)',
        this.players[this.firstPlayerIndex]?.id,
        this.firstPlayerIndex
      );
      this.room.soundEffect('agent-interrupt');
      // oxlint-disable-next-line no-floating-promises
      this.start();
    }
  }

  /**
   * 現在のターンプレイヤーのIDを取得する
   * @returns ターンプレイヤーのID
   */
  getTurnPlayer(): Player {
    // 現在のターン数と先攻インデックスから、対応するプレイヤーのインデックスを計算
    const playerIndex = (this.turn - 1 + this.firstPlayerIndex) % this.players.length;
    const player = this.players[playerIndex];

    if (!player) throw new Error('ターンプレイヤーが見つかりませんでした');
    return player;
  }

  // Game flow methods
  async start() {
    return this.run(() => gameFlow.start(this));
  }

  async turnChange(isFirstTurn: boolean = false) {
    return this.run(() => gameFlow.turnChange(this, { isFirstTurn }));
  }

  async mulligan(player: Player): Promise<void> {
    return this.run(() => gameFlow.mulligan(this, player));
  }

  // Battle methods
  async attack(attacker: Unit, parentStack?: Stack) {
    return this.run(() => battle.attack(this, attacker, parentStack));
  }

  async block(attacker: Unit): Promise<Unit | undefined> {
    return this.run(() => battle.block(this, attacker));
  }

  async preBattle(attacker: Unit, blocker: Unit) {
    return this.run(() => battle.preBattle(this, attacker, blocker));
  }

  async postBattle(attacker: Unit, blocker: Unit) {
    return this.run(() => battle.postBattle(this, attacker, blocker));
  }

  // Card operations
  async drive(player: Player, card: Unit, source: Unit | undefined = undefined) {
    return this.run(() => cardOperations.drive(this, player, card, source));
  }

  fieldEffectUnmount(target: Unit, stack?: Stack) {
    return this.run(() => cardOperations.fieldEffectUnmount(this, target, stack));
  }

  // Effect handler methods
  setEffectDisplayHandler(promptId: string, handler: Function) {
    return effectHandler.setEffectDisplayHandler(this, promptId, handler);
  }

  handleEffectResponse(promptId: string, response: string[] | undefined) {
    return this.run(() => effectHandler.handleEffectResponse(this, promptId, response));
  }

  handleContinue(promptId: string) {
    return this.run(() => effectHandler.handleContinue(this, promptId));
  }

  // Stack resolver
  async resolveStack(): Promise<void> {
    return this.run(() => stackResolver.resolveStack(this));
  }

  // Message handler
  async handleMessage(message: Message) {
    return this.run(() => messageHandler.handleMessage(this, message));
  }

  /**
   * リソースを解放する
   * 全プレイヤー切断時に呼び出される
   */
  dispose(): void {
    // 効果応答ハンドラをクリア
    this.effectResponses.clear();

    // スタックと履歴をクリア
    this.stack = [];
    this.histories = [];

    // プレイヤー参照をクリア
    this.players = [];
  }
}
