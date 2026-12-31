import { expect, test } from 'bun:test';
import { prepareInterceptTests, setupIntercept } from './testing/intercept';
const { createUnit } = await import('@/package/core/testing');
const { Trigger } = await import('@/package/core/class/card');
prepareInterceptTests();

for (const level of [1, 2, 3])
  test('黄泉国の門はレベルで枚数と移動先が変わる Lv.' + level, async () => {
    const { owner, opponent, own, card, resolve } = setupIntercept('1-4-254', '1-1-075', '1-0-009');
    card.lv = level;
    opponent.trigger.push(new Trigger(opponent, '1-4-036'), new Trigger(opponent, '1-4-036'));
    await resolve('drive', owner, own);
    expect(opponent.trigger).toHaveLength(level === 1 ? 1 : 0);
    expect(opponent.hand).toHaveLength(level === 3 ? 0 : level);
    expect(opponent.deck).toHaveLength(level === 3 ? 2 : 0);
    expect(opponent.trash).toHaveLength(0);
  });
for (const count of [2, 3, 4])
  test('大気汚染は発動前の枚数で比較する 相手' + count + '枚', async () => {
    const { owner, opponent, own, resolve } = setupIntercept('2-1-057', '2-0-031', '1-0-009');
    const ownCount = count === 4 ? 4 : 3;
    for (let i = 1; i < ownCount; i++) owner.trigger.push(new Trigger(owner, '1-4-036'));
    for (let i = 0; i < count; i++) opponent.trigger.push(new Trigger(opponent, '1-4-036'));
    await resolve('drive', owner, own);
    expect(owner.trigger).toHaveLength(count === 2 ? 0 : 3);
    expect(opponent.trigger).toHaveLength(count === 3 ? 3 : 0);
  });
test('幸せの形は発動で空いた1枠だけに消滅したカードをセットする', async () => {
  const { owner, endTurn } = setupIntercept('2-3-033', '1-0-009', '1-0-007');
  for (let i = 0; i < 3; i++) owner.trigger.push(new Trigger(owner, '1-4-036'));
  for (let i = 0; i < 5; i++) owner.delete.push(createUnit(owner, '1-0-001'));
  await endTurn();
  expect(owner.trigger).toHaveLength(4);
  expect(owner.delete).toHaveLength(4);
});
test('アシッドストームは自分のカードを3枚数え、相手だけにダメージを与える', async () => {
  const { owner, own, other, resolve } = setupIntercept('2-1-137', '1-0-009', '1-0-007');
  owner.trigger.push(new Trigger(owner, '1-4-036'));
  await resolve('drive', owner, own);
  expect(other.currentBP).toBe(7000);
  owner.trigger.push(new Trigger(owner, '1-4-036'));
  await resolve('drive', owner, own);
  expect(owner.trigger).toHaveLength(0);
  expect(own.currentBP).toBe(6000);
  expect(other.currentBP).toBe(3000);
});
for (const attacking of [true, false])
  test('真の力を見せてやろうはアタック側のみ発動する ' + attacking, async () => {
    const { own, battle } = setupIntercept('1-4-249', '1-0-009', '1-0-007', attacking);
    await battle();
    expect(own.currentBP).toBe(attacking ? 11000 : 6000);
  });
