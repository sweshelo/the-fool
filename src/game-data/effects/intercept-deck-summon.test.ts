import { expect, test } from 'bun:test';
import { prepareInterceptTests, setupIntercept } from './testing/intercept';

const { createTestContext, createUnit } = await import('@/package/core/testing');
const { Effect } = await import('@/game-data/effects');
const { Stack } = await import('@/package/core/class/stack');
const { Evolve } = await import('@/package/core/class/card');

prepareInterceptTests();

test('威嚇行動は破壊された獣を含め4体なら空き枠に召喚し、敵全体をターン終了まで攻撃禁止にする', async () => {
  const { owner, opponent, core, other, endTurn } = setupIntercept('2-3-046', '1-3-030', '1-0-009');
  const beast = createUnit(owner, '1-0-001');
  const next = createUnit(owner, '1-0-044');
  owner.field.push(beast, createUnit(owner, '1-1-002'), createUnit(owner, '1-1-002'));
  owner.deck.push(createUnit(owner, '1-0-005'), createUnit(owner, '1-0-003'), next);
  opponent.field.push(createUnit(opponent, '1-1-002'));
  const stack = new Stack({ type: '_messageReceived', source: other, core });
  Effect.break(stack, other, beast);
  await stack.resolve(core);
  expect(owner.field).toHaveLength(4);
  expect(owner.field).toContain(next);
  expect(next.hasKeyword('行動制限')).toBe(true);
  expect(owner.deck).not.toContain(next);
  for (const unit of opponent.field) expect(unit.hasKeyword('攻撃禁止')).toBe(true);
  await endTurn();
  for (const unit of opponent.field) expect(unit.hasKeyword('攻撃禁止')).toBe(false);
});

for (const full of [true, false]) {
  test('威嚇行動は召喚できない時に攻撃禁止だけを付与しない 満員=' + full, async () => {
    const { owner, core, other } = setupIntercept('2-3-046', '1-3-030', '1-0-009');
    const beast = createUnit(owner, '1-0-001');
    owner.field.push(beast);
    if (full) {
      while (owner.field.length < 5) owner.field.push(createUnit(owner, '1-0-009'));
      owner.deck.push(createUnit(owner, '1-0-001'));
    }
    const stack = new Stack({ type: '_messageReceived', source: other, core });
    Effect.break(stack, other, beast);
    await stack.resolve(core);
    expect(owner.trigger).toHaveLength(1);
    expect(other.hasKeyword('攻撃禁止')).toBe(false);
  });
}

test('全軍突撃は戦闘した味方が戦士以外でも味方の戦士全体を強化する', async () => {
  const { owner, own, other, battle, endTurn } = setupIntercept('2-3-141', '1-0-009', '1-1-002');
  const ally = createUnit(owner, '1-1-002');
  owner.field.push(ally);
  await battle();
  expect([ally.currentBP, own.currentBP, other.currentBP]).toEqual([8000, 6000, 5000]);
  await endTurn();
  expect(ally.currentBP).toBe(5000);
});
test('全軍突撃は味方の戦士がいる相手ターン終了時だけコスト3以下の戦士を特殊召喚する', async () => {
  const { owner, resolve, endTurn } = setupIntercept('2-3-141', '1-0-009', '1-1-002', false);
  const next = createUnit(owner, '1-0-036');
  owner.deck.push(next, createUnit(owner, '1-0-009'), createUnit(owner, '1-3-210'));
  await endTurn();
  expect(owner.trigger).toHaveLength(1);
  owner.field.push(createUnit(owner, '1-1-002'));
  await resolve('turnEnd', owner);
  expect(owner.trigger).toHaveLength(1);
  await endTurn();
  expect(owner.field).toContain(next);
  expect(owner.deck).toHaveLength(2);
});

test('スライムさんは戦闘破壊で珍獣を特殊召喚し、ジャンプーの通常登場効果は発生しない', async () => {
  const { core } = createTestContext();
  const owner = core.getTurnPlayer();
  const self = createUnit(owner, '2-0-326');
  const other = createUnit(owner.opponent, '1-0-009');
  const next = createUnit(owner, '1-0-019');
  owner.field.push(self);
  owner.opponent.field.push(other);
  owner.deck.push(createUnit(owner, '1-0-009'), next);
  const stack = new Stack({ type: '_messageReceived', source: other, core });
  Effect.break(stack, other, self, 'battle');
  await stack.resolve(core);
  expect(owner.field).toEqual([next]);
  expect(owner.opponent.field).toContain(other);
  expect(owner.purple ?? 0).toBe(0);
});
test('スライムさんはダメージによる破壊で分裂せず紫ゲージを2増やす', async () => {
  const { core } = createTestContext();
  const owner = core.getTurnPlayer();
  const self = createUnit(owner, '2-0-326');
  const other = createUnit(owner.opponent, '1-0-009');
  owner.field.push(self);
  owner.opponent.field.push(other);
  owner.deck.push(createUnit(owner, '1-0-003'));
  owner.purple = 1;
  const stack = new Stack({ type: '_messageReceived', source: other, core });
  Effect.damage(stack, other, self, 10000);
  await stack.resolve(core);
  expect(owner.field).toHaveLength(0);
  expect(owner.purple).toBe(3);
  expect(owner.deck).toHaveLength(1);
});

test('託された魂は戦闘で破壊された戦士と同コストまでの戦士を特殊召喚する', async () => {
  const { owner, core, other, autoResponder } = setupIntercept(
    'PR-224',
    '1-3-030',
    '1-0-009',
    false
  );
  const next = createUnit(owner, '1-0-002');
  owner.deck.push(createUnit(owner, '1-0-001'), createUnit(owner, '1-1-002'), next);
  autoResponder.setAutoBlockFirst();
  await core.attack(other);
  expect(owner.field).toEqual([next]);
  expect(owner.deck).toHaveLength(2);
});

test('叩き上げの執念は味方の勝利時に緑の通常ユニットを選び、進化ユニットを除外する', async () => {
  const { owner, own, other, resolve } = setupIntercept('1-4-267', '1-3-030', '1-0-009');
  const evolve = new Evolve(owner, '1-0-049');
  owner.deck.push(evolve, createUnit(owner, '1-1-002'));
  await resolve('win', other, own);
  expect(owner.trigger).toHaveLength(1);
  const next = createUnit(owner, '1-3-030');
  owner.deck.push(next);
  await resolve('win', own, other);
  expect(owner.trigger).toHaveLength(1);
  await resolve('win', other, own);
  expect(owner.field).toContain(next);
  expect(owner.deck).toContain(evolve);
});
