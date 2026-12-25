/**
 * ヘッドレス自己対戦ベンチマーク
 *
 * 合法手からランダムに選ぶ 2 プレイヤーを対戦させ、エンジン単体のスループットを測る。
 *
 *   bun run scripts/bench/selfplay.ts --games 300 --room headless --patch 2
 *
 * --room server   : 実サーバーと同じ Room（JSON 直列化あり・送信先はダミー）
 * --room headless : 通信・同期を何もしない Room
 * --patch 0..2    : エンジン本体に手を入れた場合の効果を見るための差し替えを適用する
 *                   1 = カタログ参照・コスト計算・ID 生成 / 2 = 1 + BP・キーワード・フィールド効果の走査
 *                   対局内容は変わらない（--trace のハッシュが一致することで確認できる）
 * --deck cards    : 効果実装済みカードのランダムデッキ（既定）
 * --deck vanilla  : 効果を持たないユニットだけのデッキ（ルール処理のみの速度）
 * --deck subset   : experiments/rust-engine に移植済みのカードだけのデッキ
 * --dump <dir>    : 対局を 1 手ごとの状態つきで書き出す（Rust 版との差分テスト用）
 */
import { parseArgs } from 'util';
import type { Message } from '@/submodule/suit/types/message/message';
import type { Core } from '@/package/core';

const { values: args } = parseArgs({
  options: {
    games: { type: 'string', default: '200' },
    warmup: { type: 'string', default: '30' },
    seed: { type: 'string', default: '1' },
    room: { type: 'string', default: 'headless' },
    deck: { type: 'string', default: 'cards' },
    patch: { type: 'string', default: '0' },
    trace: { type: 'boolean', default: false },
    dump: { type: 'string' },
  },
});

// ---- 時間と乱数とログを差し替える（エンジンを import する前に行う） ----
let state = Number(args.seed) >>> 0;
const random = () => {
  state = (state + 0x6d2b79f5) | 0;
  let t = Math.imul(state ^ (state >>> 15), 1 | state);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
// エンジン内部が消費した乱数は、差分テストで再生するために記録する
let consumed: number[] = [];
Math.random = () => {
  const value = random();
  if (args.dump) consumed.push(value);
  return value;
};

const print = console.log.bind(console);
const errors = new Map<string, number>();
console.log = () => {};
console.warn = () => {};
console.error = (...data: unknown[]) => {
  const error = data.find(item => item instanceof Error);
  const key = error instanceof Error ? error.message : String(data[0]);
  errors.set(key, (errors.get(key) ?? 0) + 1);
};

const { default: catalog } = await import('@/game-data/catalog');
const { applyEffectsToCatalog, System } = await import('@/game-data/effects');
const { Core: CoreClass } = await import('@/package/core');
const { Player } = await import('@/package/core/class/Player');
const { Card, Unit, Evolve } = await import('@/package/core/class/card');
const { Joker } = await import('@/package/core/class/card/Joker');
const { Room } = await import('@/package/server/room/room');
const { config } = await import('@/config');
await applyEffectsToCatalog();

System.sleep = () => Promise.resolve();
// turnChange は System.sleep を経由せず setTimeout を直接呼ぶ
globalThis.setTimeout = Object.assign(
  (callback: () => void) => {
    queueMicrotask(callback);
    return 0;
  },
  { __promisify__: globalThis.setTimeout.__promisify__ }
) as unknown as typeof setTimeout;

const patch = Number(args.patch);
if (patch >= 1) {
  // カタログ参照: getter 内の require を Map 参照だけにする
  Object.defineProperty(Card.prototype, 'catalog', {
    get(this: InstanceType<typeof Card>) {
      return catalog.get(this.catalogId);
    },
  });
  // コスト計算: カードテキストへの正規表現をカード種ごとに 1 度だけにする
  const bounds = new Map<string, [number, number]>();
  for (const [id, c] of catalog) {
    const min = c.ability?.match(/コストは(\d+)以下にならない/)?.[1];
    const max = c.ability?.match(/コストは(\d+)以上にならない/)?.[1];
    bounds.set(id, [min ? parseInt(min) + 1 : 0, max ? parseInt(max) - 1 : Infinity]);
  }
  Object.defineProperty(Card.prototype, 'currentCost', {
    get(this: InstanceType<typeof Card>) {
      let cost = this.catalog.cost;
      for (const { effect } of this.delta) {
        if (effect.type === 'cost') cost += effect.value;
        else if (effect.type === 'dynamic-cost') cost += effect.diff;
      }
      const [min, max] = bounds.get(this.catalogId) ?? [0, Infinity];
      return Math.max(Math.min(Math.max(cost, min), max), 0);
    },
  });
  // ID: 暗号論的乱数を連番にする
  let sequence = 0;
  crypto.randomUUID = () => `00000000-0000-0000-0000-${String(++sequence).padStart(12, '0')}`;
}

if (patch >= 2) {
  Object.defineProperty(Unit.prototype, 'currentBP', {
    get(this: InstanceType<typeof Unit>) {
      let bp = this.bp;
      for (const { effect } of this.delta) {
        if (effect.type === 'bp' || effect.type === 'dynamic-bp') bp += effect.diff;
        else if (effect.type === 'damage') bp -= effect.value;
      }
      return bp;
    },
  });
  Unit.prototype.hasKeyword = function (keyword) {
    let silent = false;
    let found = false;
    for (const { effect } of this.delta) {
      if (effect.type !== 'keyword') continue;
      if (effect.name === '沈黙') silent = true;
      if (effect.name === keyword) found = true;
    }
    if (keyword === '沈黙') return silent;
    return found && (keyword === '行動制限' || keyword === '起動' || !silent);
  };
  const { Stack } = await import('@/package/core/class/stack');
  const { Effect } = await import('@/game-data/effects');
  Object.defineProperty(Stack.prototype, 'processFieldEffect', {
    value(this: InstanceType<typeof Stack>) {
      const { players } = this.core;
      for (const player of players)
        for (const unit of player.field) {
          const { fieldEffect } = unit.catalog;
          if (fieldEffect && !unit.hasKeyword('沈黙')) {
            this.processing = unit;
            fieldEffect(this);
            this.processing = undefined;
          }
          for (const delta of unit.delta)
            if (delta.effect.type === 'dynamic-bp')
              delta.effect.diff = delta.calculator?.(unit) ?? 0;
          for (const owner of players)
            for (const target of owner.field)
              if (target.currentBP <= 0 && !target.leaving)
                Effect.break(this, unit, target, 'effect');
        }
      for (const player of players)
        for (const zone of [player.hand, player.trigger])
          for (const card of zone) {
            card.catalog.handEffect?.(this.core, card);
            for (const delta of card.delta)
              if (delta.effect.type === 'dynamic-cost')
                delta.effect.diff = delta.calculator?.(card) ?? 0;
          }
      this.core.room.sync(true);
    },
  });
}

// ---- 自動応答する Room ----
let decisions = 0;
let prompts = 0;
let syncs = 0;
let bytes = 0;

const pick = <T>(items: readonly T[]): T | undefined => items[Math.floor(random() * items.length)];

// 差分テスト用の記録
const uids = new Map<string, number>();
let answers: string[] = [];
let deckOut = false;
const uidsOf = (cards: string[]) => cards.map(id => uids.get(id) ?? -1).join(',');
const { initDeck } = Player.prototype;
Player.prototype.initDeck = function () {
  deckOut = true;
  return initDeck.call(this);
};

class SelfPlayRoom extends Room {
  finished: string | undefined;
  winner: string | undefined;

  override broadcastToAll(message: Message) {
    if (args.room === 'server') super.broadcastToAll(message);
    this.respond(message);
  }

  override broadcastToPlayer(playerId: string, message: Message) {
    if (args.room === 'server') super.broadcastToPlayer(playerId, message);
    this.respond(message, playerId);
  }

  private respond({ payload }: Message, playerId?: string) {
    const { core } = this;
    switch (payload.type) {
      case 'SituationCompleted':
        if (!this.finished) this.winner = payload.winner;
        this.finished ??= payload.reason;
        return;
      case 'MulliganStart':
        decisions++;
        queueMicrotask(() => {
          for (const id of core.effectResponses.keys())
            if (id.startsWith(`${core.id}_mulligan_${playerId}_`))
              return core.handleEffectResponse(id, ['done']);
        });
        return;
      case 'DisplayEffect':
        queueMicrotask(() => core.handleContinue(payload.promptId));
        return;
      case 'Choices': {
        prompts++;
        const { choices, promptId } = payload;
        const ids = (choices.items as { id: string }[]).map(item => item.id);
        const allIds = [...ids];
        const cancelable =
          choices.type === 'intercept' || ('isCancelable' in choices && choices.isCancelable);
        if (ids.length + (cancelable ? 1 : 0) > 1) decisions++;
        const count = choices.type === 'card' ? (choices.count ?? 1) : 1;
        const answer: string[] = [];
        if (!cancelable || random() < 0.5)
          while (answer.length < count && ids.length > 0)
            answer.push(...ids.splice(Math.floor(random() * ids.length), 1));
        if (args.dump) answers.push(`${uidsOf(allIds)}/${uidsOf(answer)}`);
        queueMicrotask(() => core.handleEffectResponse(promptId, answer));
        return;
      }
    }
  }
}

function createRoom() {
  const room = new SelfPlayRoom('bench', structuredClone(config.game));
  if (args.room === 'server') {
    const sync = room.sync;
    room.sync = (force?: boolean) => {
      syncs++;
      sync(force);
    };
    for (const id of ['p0', 'p1'])
      room.clients.set(id, {
        readyState: 1,
        send: (data: string) => (bytes += data.length),
      } as never);
  } else {
    room.sync = () => void syncs++;
    room.soundEffect = () => {};
    room.visualEffect = () => {};
  }
  return room;
}

// ---- デッキ ----
const pool = [...catalog.entries()].filter(([, c]) => !c.name.includes('ダミー'));
const has = (c: (typeof pool)[number][1]) =>
  Object.keys(c).some(key => /^(on|check|fieldEffect|handEffect)/.test(key));
const ids = (type: string, effect = true) =>
  pool.filter(([, c]) => c.type === type && has(c) === effect).map(([id]) => id);
const units = ids('unit');
const evolves = ids('advanced_unit');
const triggers = ids('trigger');
const intercepts = ids('intercept');
const jokers = ids('joker');
const vanilla = ids('unit', false).filter(id => !catalog.get(id)?.species?.includes('ウィルス'));

/** experiments/rust-engine に移植済みのカード */
const ported = {
  // prettier-ignore
  unit: [
    '1-0-001', '1-0-003', '1-0-007', '1-0-008', '1-0-016', '1-0-019', '1-0-020', '1-0-021', '1-0-028',
    '1-0-031', '1-0-034', '1-0-102', '1-0-110', '1-0-114', '1-1-072', '1-2-005', '1-2-119',
  ],
  trigger: ['1-0-118', '1-0-121', '1-0-122'],
  intercept: ['1-0-088', '1-0-096', '1-0-097', '1-0-124', '1-0-136'],
};

function buildDeck() {
  const take = (from: string[], n: number) => Array.from({ length: n }, () => pick(from) ?? '');
  if (args.deck === 'vanilla') return { cards: take(vanilla, 40), jokers: [] };
  if (args.deck === 'subset')
    return {
      cards: [
        ...take(ported.unit, 24),
        ...take(vanilla, 4),
        ...take(ported.trigger, 5),
        ...take(ported.intercept, 7),
      ],
      jokers: [],
    };
  // 色を揃えないとインターセプトも進化もほとんど使えないため、2 色に絞る
  const colors = [1, 2, 3, 4, 5].sort(() => random() - 0.5).slice(0, 2);
  const inColor = (from: string[]) =>
    from.filter(id => [...colors, 6].includes(catalog.get(id)?.color ?? 0));
  return {
    cards: [
      ...take(inColor(units), 24),
      ...take(inColor(evolves), 4),
      ...take(inColor(triggers), 5),
      ...take(inColor(intercepts), 7),
    ],
    jokers: take(jokers, 2),
  };
}

// ---- 合法手の列挙 ----
type Payload = Message['payload'];

function legalActions(core: Core): Payload[] {
  const player = core.getTurnPlayer();
  const { rule } = core.room;
  const base = { player: player.id, remainingTime: 30 };
  const actions: unknown[] = [];

  for (const card of player.hand) {
    if (card instanceof Joker) continue;
    if (player.trigger.length < rule.player.max.trigger)
      actions.push({ type: 'TriggerSet', ...base, target: { id: card.id } });

    const same = player.hand.find(
      c => c !== card && c.catalog.name === card.catalog.name && card.lv < 3
    );
    if (same)
      actions.push({
        type: 'Override',
        ...base,
        parent: { id: card.id },
        target: { id: same.id },
      });

    if (!(card instanceof Unit)) continue;
    if (card.delta.some(delta => delta.effect.type === 'banned')) continue;
    const mitigate = player.trigger.some(
      c =>
        c.catalog.color === card.catalog.color &&
        (c.catalog.type === 'unit' || c.catalog.type === 'advanced_unit')
    );
    if (card.currentCost - (mitigate ? 1 : 0) > player.cp.current) continue;

    if (card instanceof Evolve) {
      for (const source of player.field)
        if (
          source.catalog.color === card.catalog.color &&
          !source.catalog.species?.includes('ウィルス') &&
          !source.hasKeyword('進化禁止')
        )
          actions.push({
            type: 'EvolveDrive',
            ...base,
            target: { id: card.id },
            source: { id: source.id },
          });
    } else if (player.field.length < rule.player.max.field) {
      actions.push({ type: 'UnitDrive', ...base, target: { id: card.id } });
    }
  }

  const canAttack = !(rule.system.handicap.attack && core.turn === 1);
  for (const unit of player.field) {
    if (canAttack && unit.active && !unit.hasKeyword('行動制限') && !unit.hasKeyword('攻撃禁止'))
      actions.push({ type: 'Attack', ...base, target: { id: unit.id } });
    if (unit.canBoot) actions.push({ type: 'Boot', ...base, target: { id: unit.id } });
  }

  for (const joker of player.joker.card)
    if (joker.isAvailable) actions.push({ type: 'JokerDrive', ...base, target: { id: joker.id } });

  return actions as Payload[];
}

// ---- 差分テスト用の書き出し ----
const names = [...new Set([...catalog.values()].map(c => c.name))];
const dumped = [...vanilla, ...Object.values(ported).flat()];
const dumpLines: string[] = [];

function dumpCards(): string {
  const effects = new Set(Object.values(ported).flat());
  return dumped
    .map(id => {
      const c = catalog.get(id);
      if (!c) throw new Error(`カタログに存在しません: ${id}`);
      const insect = c.species?.includes('昆虫') ? 1 : 0;
      const bp = [0, 1, 2].map(i => c.bp?.[i] ?? 0);
      const effect = effects.has(id) ? id : '-';
      return [c.type, c.color, c.cost, ...bp, names.indexOf(c.name), insect, effect].join(' ');
    })
    .join('\n');
}

function snapshot(core: Core): string {
  const list = (cards: { id: string }[]) => uidsOf(cards.map(card => card.id));
  const players = core.players.map(p =>
    [
      p.life.current,
      p.cp.current,
      list(p.hand),
      p.field
        .map(
          u =>
            `${uids.get(u.id)}:${u.lv}:${u.bp}:${u.currentBP}:${u.active ? 1 : 0}:${u.delta.length}`
        )
        .join(','),
      list(p.trigger),
      list(p.trash),
      list(p.deck),
    ].join('|')
  );
  return `${core.turn} ${players.join(' ')}`;
}

/** 直前の操作で消費した乱数・選択と、操作後の状態を書き出す */
function record(core: Core, action: string) {
  dumpLines.push(`A ${action}`, `R ${consumed.join(',')}`, `P ${answers.join(';')}`);
  dumpLines.push(`S ${snapshot(core)}`);
  consumed = [];
  answers = [];
}

// ---- 1 試合 ----
let actionsTaken = 0;
let turns = 0;
const reasons = new Map<string, number>();

async function play(): Promise<string> {
  const room = createRoom();
  const core: Core = new CoreClass(room);
  room.core = core;
  core.players.push(
    new Player({ id: 'p0', name: 'p0', deck: buildDeck() }, core),
    new Player({ id: 'p1', name: 'p1', deck: buildDeck() }, core)
  );
  core.firstPlayerIndex = random() < 0.5 ? 0 : 1;
  if (args.dump) {
    uids.clear();
    core.players.flatMap(p => p.deck).forEach((card, index) => uids.set(card.id, index));
    const decks = core.players.map(p => p.deck.map(c => dumped.indexOf(c.catalogId)).join(','));
    dumpLines.push(`G ${core.firstPlayerIndex} ${decks.join(' ')}`);
    consumed = [];
    answers = [];
  }
  deckOut = false;
  await core.start();
  if (args.dump) record(core, 'Start');

  const trace: string[] = [];
  let inTurn = 0;
  let turn = core.turn;
  while (!room.finished) {
    if (core.turn !== turn) {
      turn = core.turn;
      inTurn = 0;
    }
    const actions = legalActions(core);
    decisions++;
    actionsTaken++;
    const end = { type: 'TurnEnd', player: core.getTurnPlayer().id, remainingTime: 30 } as Payload;
    // 手が残っているうちは 1/8 の確率でしかターンを終えない
    const payload =
      actions.length === 0 || inTurn++ > 40 || random() < 0.125 ? end : (pick(actions) ?? end);
    try {
      await core.handleMessage({ action: { type: 'game', handler: 'core' }, payload });
    } catch (error) {
      // Terminate は resolveStack の外側の Stack からここまで届く
      if (!room.finished) console.error(error);
    }
    if (args.dump) {
      // デッキの作り直しは新しいカードを生むため、差分テストの対象はその直前までとする
      if (deckOut) break;
      if (room.finished) dumpLines.push(`E ${room.finished} ${room.winner ?? '-'}`);
      const { type, target, parent } = payload as Record<string, unknown> as {
        type: string;
        target?: { id: string };
        parent?: { id: string };
      };
      const uid = [parent, target].filter(card => card !== undefined).map(card => card.id);
      record(core, `${type} ${uidsOf(uid)}`);
    }
    if (args.trace)
      trace.push(
        `${core.turn}:${payload.type}:${core.players.map(p => `${p.life.current}/${p.field.map(u => u.currentBP)}/${p.hand.length}`)}`
      );
  }
  const reason = room.finished ?? 'deckout';
  reasons.set(reason, (reasons.get(reason) ?? 0) + 1);
  turns += core.turn;
  await room.dispose();
  return Bun.hash(trace.join('\n')).toString(16);
}

for (let i = 0; i < Number(args.warmup); i++) await play();
decisions = prompts = syncs = bytes = actionsTaken = turns = 0;
errors.clear();
reasons.clear();
dumpLines.length = 0;
state = Number(args.seed) >>> 0;

const games = Number(args.games);
const started = Bun.nanoseconds();
const cpu = process.cpuUsage();
const hashes: string[] = [];
for (let i = 0; i < games; i++) hashes.push(await play());
const seconds = (Bun.nanoseconds() - started) / 1e9;
const used = process.cpuUsage(cpu);

print(
  JSON.stringify({
    room: args.room,
    deck: args.deck,
    patch,
    games,
    seconds: +seconds.toFixed(3),
    cpuSeconds: +((used.user + used.system) / 1e6).toFixed(3),
    gamesPerSec: +(games / seconds).toFixed(1),
    decisionsPerSec: Math.round(decisions / seconds),
    usPerDecision: +((seconds * 1e6) / decisions).toFixed(1),
    perGame: {
      decisions: +(decisions / games).toFixed(1),
      actions: +(actionsTaken / games).toFixed(1),
      prompts: +(prompts / games).toFixed(1),
      turns: +(turns / games).toFixed(1),
      syncs: +(syncs / games).toFixed(1),
      kilobytesSent: +(bytes / games / 1000).toFixed(0),
    },
    reasons: Object.fromEntries(reasons),
    errors: [...errors].sort((a, b) => b[1] - a[1]).slice(0, 12),
    pool: [units, evolves, triggers, intercepts, jokers, vanilla].map(p => p.length),
    ...(args.trace && { trace: Bun.hash(hashes.join()).toString(16) }),
  })
);
if (args.dump) {
  await Bun.write(`${args.dump}/cards.txt`, `${dumpCards()}\n`);
  await Bun.write(`${args.dump}/games.txt`, `${dumpLines.join('\n')}\n`);
}
process.exit(0);
