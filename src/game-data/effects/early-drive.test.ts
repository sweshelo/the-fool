import { expect, test } from 'bun:test';
import { prepareInterceptTests, setupIntercept } from './testing/intercept';
const { createUnit } = await import('@/package/core/testing');
const { Intercept, Trigger } = await import('@/package/core/class/card');
prepareInterceptTests();

test('ベーシック・キャノンとプレスは味方登場時だけ敵に合計5000ダメージ', async () => {
  const { owner, opponent, own, other, resolve } = setupIntercept('1-0-131', '1-0-009', '1-0-009');
  owner.trigger.push(new Trigger(owner, '1-0-054'));
  await resolve('drive', opponent, other);
  expect(owner.trigger).toHaveLength(2);
  await resolve('drive', owner, own);
  expect(other.currentBP).toBe(1000);
});
for (const [id, damage] of new Map([
  ['1-0-083', 3000],
  ['1-0-132', 4000],
  ['1-1-067', 0],
]))
  test(id + ' は敵に行動済がいなければ消費しない', async () => {
    const { owner, opponent, own, other, resolve } = setupIntercept(id, '1-1-075', '1-0-009');
    await resolve('drive', owner, own);
    expect(owner.trigger).toHaveLength(1);
    const spent = createUnit(opponent, '1-0-009');
    spent.active = false;
    opponent.field.push(spent);
    await resolve('drive', owner, own);
    expect(other.currentBP).toBe(6000);
    expect(owner.trigger).toHaveLength(0);
    if (damage) expect(spent.currentBP).toBe(spent.bp - damage);
    else expect(opponent.delete).toContain(spent);
  });
test('フォトン・ソードは味方を回復しショックライトニングは行動済の敵全体を攻撃', async () => {
  const { owner, opponent, own, other, resolve } = setupIntercept('1-0-084', '1-1-075', '1-0-009');
  own.active = false;
  const a = createUnit(opponent, '1-0-009'),
    b = createUnit(opponent, '1-0-009');
  a.active = false;
  b.active = false;
  opponent.field.push(a, b);
  owner.trigger.push(new Intercept(owner, '1-0-134'));
  owner.cp.current = 4;
  await resolve('drive', owner, own);
  expect(own.active).toBe(true);
  expect(other.currentBP).toBe(6000);
  expect(a.currentBP).toBe(3000);
  expect(b.currentBP).toBe(3000);
});
test('マジックブックは捨札がないと使えず、あれば選んで回収', async () => {
  const { owner, own, autoResponder, resolve } = setupIntercept('1-0-093', '1-0-038', '1-0-009');
  await resolve('drive', owner, own);
  expect(owner.trigger).toHaveLength(1);
  const card = createUnit(owner);
  owner.trash.push(createUnit(owner), card);
  autoResponder.setHandler('card', () => [card.id]);
  await resolve('drive', owner, own);
  expect(owner.hand).toEqual([card]);
});
test('ナチュラルフルーツ・ハンティングアイ・一騎当千の神器は登場した本人だけを強化', async () => {
  const { owner, own, resolve, endTurn } = setupIntercept('1-0-098', '1-3-030', '1-0-009');
  const ally = createUnit(owner, '1-3-030');
  owner.field.push(ally);
  owner.trigger.push(new Intercept(owner, '1-0-139'), new Intercept(owner, '1-1-093'));
  owner.cp.current = 4;
  await resolve('drive', owner, own);
  await endTurn();
  expect(ally.bp).toBe(5000);
  expect(own.bp).toBe(8000);
  expect(own.hasKeyword('貫通')).toBe(true);
  expect(own.hasKeyword('加護')).toBe(true);
});
test('ハウリングは手札上限まで補充しストームバスターは基本BP低下とCP回復を行う', async () => {
  const { owner, own, other, core, resolve } = setupIntercept('1-0-099', '1-3-030', '1-0-009');
  owner.hand.push(
    ...Array.from({ length: core.room.rule.player.max.hand - 1 }, () => createUnit(owner))
  );
  owner.deck.push(createUnit(owner), createUnit(owner));
  await resolve('drive', owner, own);
  expect(owner.hand).toHaveLength(core.room.rule.player.max.hand);
  const card = new Intercept(owner, '1-1-099');
  owner.trigger.push(card);
  owner.cp.current = card.catalog.cost;
  await resolve('drive', owner, own);
  expect(owner.cp.current).toBe(1);
  expect(other.bp).toBe(3000);
});
test('鎮静剤は敵も選べ、威嚇のオーラは味方の珍獣だけを選ぶ', async () => {
  const { owner, own, other, resolve, autoResponder } = setupIntercept(
    '1-1-029',
    '1-3-030',
    '1-0-009'
  );
  other.lv = 2;
  autoResponder.setHandler('unit', () => [other.id]);
  await resolve('drive', owner, own);
  expect(other.lv).toBe(1);
  owner.trigger.push(new Intercept(owner, '1-1-030'));
  owner.cp.current = 3;
  await resolve('drive', owner, own);
  expect(owner.trigger).toHaveLength(1);
  const beast = createUnit(owner, '1-0-014');
  owner.field.push(beast);
  autoResponder.setHandler('unit', () => [beast.id]);
  await resolve('drive', owner, own);
  expect(beast.lv).toBe(2);
  expect(own.lv).toBe(1);
});
