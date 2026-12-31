import { expect, test } from 'bun:test';
import { prepareInterceptTests, setupIntercept } from './testing/intercept';
const { createUnit } = await import('@/package/core/testing');
const { Effect } = await import('@/game-data/effects');
const { Stack } = await import('@/package/core/class/stack');
const { Trigger } = await import('@/package/core/class/card');
prepareInterceptTests();

test('エクトプラズムは敵の破壊に反応せず敵の破壊効果耐性を尊重', async () => {
  const { core, owner, opponent, own, other, resolve } = setupIntercept(
    '1-0-092',
    '1-0-038',
    '1-0-009'
  );
  await resolve('break', own, other);
  expect(owner.trigger).toHaveLength(1);
  const stack = new Stack({ type: '_messageReceived', source: owner, core });
  Effect.keyword(stack, other, other, '破壊効果耐性');
  Effect.break(stack, other, own);
  await stack.resolve(core);
  expect(owner.trigger).toHaveLength(0);
  expect(opponent.field).toContain(other);
});
test('ミスチーフは相手自身の破棄やレベル1だけの場で消費しない', async () => {
  const { owner, opponent, own, other, resolve } = setupIntercept('1-1-036', '1-0-038', '1-0-009');
  const card = createUnit(opponent);
  await resolve('handes', own, card);
  expect(owner.trigger).toHaveLength(1);
  other.lv = 2;
  await resolve('handes', other, card);
  expect(owner.trigger).toHaveLength(1);
  await resolve('handes', own, card);
  expect(opponent.trash).toContain(other);
});
test('無限ループは自分の場だけでも1000ダメージを6回繰り返す', async () => {
  const { opponent, own, owner, resolve } = setupIntercept('1-1-065', '1-0-011', '1-0-009');
  opponent.field.length = 0;
  await resolve('drive', owner, own);
  expect(own.currentBP).toBe(1000);
  expect(own.delta.filter(d => d.effect.type === 'damage')).toHaveLength(6);
});
test('レイニーフレイムは味方登場時に両軍の全員へ2000ダメージ', async () => {
  const { owner, opponent, own, other, resolve } = setupIntercept('1-1-095', '1-0-009', '1-0-009');
  await resolve('drive', opponent, other);
  expect(owner.trigger).toHaveLength(1);
  await resolve('drive', owner, own);
  expect(own.currentBP).toBe(4000);
  expect(other.currentBP).toBe(4000);
});
test('ブラックマスクは両者の伏せ札を1枚ずつ破壊し自身が破壊した札も回収できる', async () => {
  const { owner, opponent, own, other, resolve } = setupIntercept('1-1-068', '1-0-038', '1-0-009');
  const ownCard = new Trigger(owner, '1-1-089'),
    enemyCard = new Trigger(opponent, '1-1-089');
  owner.trigger.push(ownCard);
  opponent.trigger.push(enemyCard);
  await resolve('break', other, own);
  expect(owner.hand).toEqual([ownCard]);
  expect(opponent.trash).toContain(enemyCard);
});
test('ブラックマスクは他に自分の伏せ札がなくても相手の伏せ札を破壊する', async () => {
  const { owner, opponent, own, other, resolve } = setupIntercept('1-1-068', '1-0-038', '1-0-009');
  opponent.trigger.push(new Trigger(opponent, '1-1-089'));
  await resolve('break', other, own);
  expect(opponent.trigger).toHaveLength(0);
  expect(owner.hand).toHaveLength(0);
});
for (const count of [0, 1, 2, 3])
  test('ソウル・シックルは敵' + count + '体から最大2体を破壊し、対象なしでは使わない', async () => {
    const { owner, opponent, own, other, resolve } = setupIntercept(
      '1-1-069',
      '1-0-038',
      '1-0-009'
    );
    opponent.field.length = 0;
    opponent.field.push(...Array.from({ length: count }, () => createUnit(opponent, '1-0-009')));
    await resolve('break', other, own);
    expect(owner.trigger).toHaveLength(count === 0 ? 1 : 0);
    expect(opponent.trash).toHaveLength(Math.min(count, 2));
  });
