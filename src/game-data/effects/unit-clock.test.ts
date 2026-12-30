import { afterAll, beforeAll, expect, test } from 'bun:test';

const { System, Effect, applyEffectsToCatalog } = await import('@/game-data/effects');
const { createTestContext, createUnit } = await import('@/package/core/testing');
const { Stack } = await import('@/package/core/class/stack');
const sleep = System.sleep;

beforeAll(async () => {
  await applyEffectsToCatalog();
  System.sleep = async () => {};
});

afterAll(() => {
  System.sleep = sleep;
});

function setup() {
  const { core, autoResponder } = createTestContext();
  autoResponder.setAutoSelectFirst();
  const owner = core.getTurnPlayer();
  const opponent = owner.opponent;
  return { core, owner, opponent };
}

test('アジ・ダハーカはオーバークロックでレベル2以上の敵だけを破壊', async () => {
  const { core, owner, opponent } = setup();
  const low = createUnit(opponent, '1-1-002');
  const high = createUnit(opponent, '1-0-009');
  high.lv = 2;
  opponent.field.push(low, high);
  const unit = createUnit(owner, '1-4-223');
  unit.lv = 3;
  await core.drive(owner, unit);
  expect(opponent.field).toEqual([low]);
});

test('ゴールドメイデンは不死の味方をクロックアップし、自身が破壊されると味方全体をLv1に戻す', async () => {
  const { core, owner } = setup();
  const undead = createUnit(owner, '1-0-028');
  const other = createUnit(owner, '1-1-002');
  other.lv = 2;
  owner.field.push(other, undead);
  const self = createUnit(owner, '1-4-306');
  await core.drive(owner, self);
  expect(undead.lv).toBe(2);
  const stack = new Stack({ type: '_messageReceived', source: owner, core });
  Effect.break(stack, self, self);
  await stack.resolve(core);
  expect(owner.field.map(unit => unit.lv)).toEqual([1, 1]);
});

for (const id of ['1-2-120', '1-3-108']) {
  test(id + ' は被弾でLv3未満を選びクロックアップする', async () => {
    const { core, owner, opponent } = setup();
    const target = createUnit(opponent, id);
    const attacker = createUnit(owner, '1-1-002');
    attacker.lv = 3;
    owner.field.push(attacker);
    opponent.field.push(target);
    await core.attack(attacker);
    expect(target.lv).toBe(2);
    if (id === '1-2-120') expect(target.hasKeyword('貫通')).toBe(true);
  });
}

test('オトタチバナヒメは相手ターンの破壊で残った味方の行動権を回復', async () => {
  const { core, owner, opponent } = setup();
  const self = createUnit(opponent, '1-3-108');
  const other = createUnit(opponent, '1-1-002');
  other.active = false;
  opponent.field.push(self, other);
  const stack = new Stack({ type: '_messageReceived', source: owner, core });
  Effect.break(stack, self, self);
  await stack.resolve(core);
  expect(other.active).toBe(true);
});

test('ファニーテイマーは登場時とオーバークロック時に両軍1体ずつへ手札枚数分のダメージ', async () => {
  const { core, owner, opponent } = setup();
  const own = createUnit(owner, '1-0-009');
  const other = createUnit(opponent, '1-0-009');
  owner.field.push(own);
  opponent.field.push(other);
  opponent.hand.push(createUnit(opponent), createUnit(opponent));
  const self = createUnit(owner, '1-4-301');
  self.lv = 3;
  await core.drive(owner, self);
  expect([own.currentBP, other.currentBP]).toEqual([2000, 2000]);
});

test('ホーリードラゴンは相手ターンに行動権を消費し、Lv3へのクロックアップで行動済みの敵だけ消滅', async () => {
  const { core, owner, opponent } = setup();
  const self = createUnit(owner, '1-2-027');
  owner.field.push(self);
  const first = createUnit(opponent, '1-0-009');
  const second = createUnit(opponent, '1-0-009');
  opponent.field.push(first, second);
  await new Stack({ type: 'turnStart', source: owner, core }).resolve(core);
  expect(first.active).toBe(true);
  await new Stack({ type: 'turnStart', source: opponent, core }).resolve(core);
  expect(first.active).toBe(false);
  await new Stack({ type: 'turnEnd', source: opponent, core }).resolve(core);
  expect(self.lv).toBe(2);
  expect(opponent.delete).toHaveLength(0);
  first.active = false;
  await new Stack({ type: 'turnEnd', source: opponent, core }).resolve(core);
  expect(self.lv).toBe(3);
  expect(opponent.delete).toEqual([first]);
  expect(self.overclocked).toBe(true);
  await new Stack({ type: 'turnStart', source: opponent, core }).resolve(core);
  expect(second.active).toBe(true);
});

test('ヘイムダルは自身の登場でBP8000の敵を破壊し、破壊時は別の敵をクロックアップする', async () => {
  const { core, owner, opponent } = setup();
  const self = createUnit(owner, '1-4-114');
  const low = createUnit(opponent, '1-0-007');
  const high = createUnit(opponent, '1-2-041');
  opponent.field.push(low, high);
  await core.drive(owner, self);
  expect(opponent.field).toEqual([low]);
  const stack = new Stack({ type: '_messageReceived', source: owner, core });
  Effect.break(stack, self, self);
  await stack.resolve(core);
  expect(low.lv).toBe(2);
});

test('アシストソルジャーは破壊される自身を除いて両軍の1体をクロックアップ', async () => {
  const { core, owner, opponent } = setup();
  const self = createUnit(owner, '1-3-020');
  const own = createUnit(owner, '1-3-030');
  const other = createUnit(opponent, '1-1-002');
  owner.field.push(self, own);
  opponent.field.push(other);
  const stack = new Stack({ type: '_messageReceived', source: owner, core });
  Effect.break(stack, self, self);
  await stack.resolve(core);
  expect([own.lv, other.lv]).toEqual([2, 2]);
});

test('ポメ錦はブロック時の基本BP低下後、オーバークロックでコスト1以下の両軍を消滅', async () => {
  const { core, owner, opponent } = setup();
  const self = createUnit(owner, '1-3-010');
  const other = createUnit(opponent, '1-1-002');
  owner.field.push(self, createUnit(owner, '1-3-030'));
  opponent.field.push(other, createUnit(opponent, '1-1-075'));
  await new Stack({ type: 'block', source: other, target: self, core }).resolve(core);
  expect(self.bp).toBe(4000);
  const stack = new Stack({ type: '_messageReceived', source: owner, core });
  Effect.clock(stack, self, self, 2);
  await stack.resolve(core);
  expect(owner.delete).toHaveLength(1);
  expect(opponent.field).toEqual([other]);
});

test('スパルタソルジャーはすでにLv1の味方を飛ばしてLv3の敵をLv1にする', async () => {
  const { core, owner, opponent } = setup();
  const other = createUnit(opponent, '1-1-002');
  other.lv = 3;
  opponent.field.push(other);
  await core.drive(owner, createUnit(owner, '2-0-107'));
  expect(other.lv).toBe(1);
});

for (const hand of [2, 3]) {
  test('浸食のミュウは相手の手札' + hand + '枚のとき登場と他の味方の破壊で条件判定', async () => {
    const { core, owner, opponent } = setup();
    const self = createUnit(owner, '1-3-025');
    const own = createUnit(owner, '1-0-009');
    const other = createUnit(opponent, '1-1-002');
    owner.field.push(own);
    opponent.field.push(other);
    for (let i = 0; i < hand; i++) opponent.hand.push(createUnit(opponent));
    await core.drive(owner, self);
    expect([own.bp, other.bp]).toEqual(hand === 2 ? [5000, 4000] : [6000, 5000]);
    expect(self.bp).toBe(3000);
    const stack = new Stack({ type: '_messageReceived', source: owner, core });
    Effect.break(stack, self, own);
    await stack.resolve(core);
    expect(self.lv).toBe(hand === 2 ? 2 : 1);
  });
}

test('TA-YUはデッキが残り2枚なら両方を捨て、破壊されたら別の個体を選ぶ', async () => {
  const { core, owner, opponent } = setup();
  const self = createUnit(owner, '2-0-015');
  const other = createUnit(opponent, '1-1-002');
  opponent.field.push(other);
  owner.deck.push(createUnit(owner), createUnit(owner));
  await core.drive(owner, self);
  expect(owner.deck).toHaveLength(0);
  expect(owner.trash).toHaveLength(2);
  const stack = new Stack({ type: '_messageReceived', source: owner, core });
  Effect.break(stack, self, self);
  await stack.resolve(core);
  expect(other.lv).toBe(2);
});
