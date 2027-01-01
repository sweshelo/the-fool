import { expect, test } from 'bun:test';
import { prepareInterceptTests, setupIntercept } from './testing/intercept';

const { createUnit } = await import('@/package/core/testing');
const { Trigger } = await import('@/package/core/class/card');

prepareInterceptTests();

for (const blue of [true, false]) {
  const name = blue ? '水' : '光';
  const id = blue ? 'PR-037' : 'PR-036';
  const colorUnit = blue ? '1-0-036' : '1-1-075';
  test(name + 'のエレメント・コアは同色2体でターン開始時効果を解決する', async () => {
    const { owner, own, resolve } = setupIntercept(id, colorUnit, '1-0-009');
    const red = createUnit(owner, '1-0-009');
    owner.field.push(red);
    await resolve('turnStart', owner);
    expect(owner.trigger).toHaveLength(1);
    const second = createUnit(owner, colorUnit);
    owner.field.push(second);
    await resolve('turnStart', owner);
    expect(owner.cp.current).toBe(blue ? 3 : 0);
    expect(own.hasKeyword('加護')).toBe(!blue);
    expect(second.hasKeyword('加護')).toBe(!blue);
    expect(red.hasKeyword('加護')).toBe(false);
  });
  test(name + 'のエレメント・コアは味方登場時に同色のカードだけを2枚まで加える', async () => {
    const { owner, own, other, opponent, resolve } = setupIntercept(id, colorUnit, '1-0-009');
    const second = createUnit(owner, colorUnit);
    owner.deck.push(
      createUnit(owner, '1-0-009'),
      createUnit(owner, colorUnit),
      createUnit(owner, colorUnit),
      createUnit(owner, colorUnit)
    );
    await resolve('drive', owner, own);
    owner.field.push(second);
    await resolve('drive', opponent, other);
    expect(owner.trigger).toHaveLength(1);
    await resolve('drive', owner, second);
    expect(owner.hand.map(card => card.catalogId)).toEqual([colorUnit, colorUnit]);
    expect(owner.deck).toHaveLength(2);
  });
}
test('不毛の大地は敵の複数種族のうち4体以上揃った種族だけを両軍で沈黙させる', async () => {
  const { owner, own, other, opponent, resolve } = setupIntercept('1-3-045', '1-0-010', '1-1-073');
  const devil = createUnit(opponent, '1-0-033');
  opponent.field.push(devil, createUnit(opponent, '1-0-010'), createUnit(opponent, '1-0-010'));
  await resolve('drive', opponent, other);
  expect(owner.trigger).toHaveLength(1);
  opponent.field.push(createUnit(opponent, '1-0-010'));
  await resolve('drive', opponent, other);
  expect(own.hasKeyword('沈黙')).toBe(true);
  expect(other.hasKeyword('沈黙')).toBe(true);
  expect(devil.hasKeyword('沈黙')).toBe(false);
});
test('不毛の大地は自ターン開始時に1枚引く', async () => {
  const { owner, resolve } = setupIntercept('1-3-045', '1-0-009', '1-0-009');
  const draw = createUnit(owner, '1-0-009');
  owner.deck.push(draw);
  await resolve('turnStart', owner);
  expect(owner.hand).toEqual([draw]);
});
test('デイトレーダーは相手のLv2とLv3を1体ずつ数える', async () => {
  const { owner, opponent, resolve } = setupIntercept('1-4-262', '1-0-036', '1-0-009');
  await resolve('turnStart', owner);
  expect(owner.trigger).toHaveLength(1);
  for (const lv of [2, 3]) {
    const unit = createUnit(opponent, '1-1-002');
    unit.lv = lv;
    opponent.field.push(unit);
  }
  await resolve('turnStart', owner);
  expect(owner.cp.current).toBe(2);
});
test('マジカルハットは行動済みの敵が2体以上で先頭からトリガーだけ2枚引く', async () => {
  const { owner, opponent, other, resolve } = setupIntercept('1-4-057', '1-1-075', '1-0-009');
  const first = new Trigger(owner, '1-4-234');
  const second = new Trigger(owner, '1-3-238');
  owner.deck.push(createUnit(owner), first, second, new Trigger(owner, '1-3-238'));
  other.active = false;
  await resolve('turnStart', owner);
  expect(owner.trigger).toHaveLength(1);
  const unit = createUnit(opponent, '1-0-009');
  unit.active = false;
  opponent.field.push(unit);
  await resolve('turnStart', owner);
  expect(owner.hand).toEqual([first, second]);
});
test('ミスディレクションは両者の手札上限を個別に判定し、満杯の側だけ捨札に送る', async () => {
  const { owner, opponent, own, other, resolve } = setupIntercept('1-4-255', '1-1-075', '1-0-009');
  for (let i = 0; i < 7; i++) owner.hand.push(createUnit(owner));
  await resolve('turnStart', owner);
  expect(owner.trash).toContain(own);
  expect(opponent.hand).toEqual([other]);
});
test('運命を繋ぐ糸は味方が2体揃うと行動権を全て消費してから選んだカードを手札に加える', async () => {
  const { owner, resolve, autoResponder } = setupIntercept('2-2-139', '1-1-075', '1-0-009');
  const chosen = createUnit(owner, '1-0-009');
  owner.deck.push(createUnit(owner, '1-1-002'), chosen);
  await resolve('turnStart', owner);
  expect(owner.trigger).toHaveLength(1);
  owner.field.push(createUnit(owner, '1-0-009'));
  autoResponder.setHandler('card', () => {
    expect(owner.field.every(unit => !unit.active)).toBe(true);
    return [chosen.id];
  });
  await resolve('turnStart', owner);
  expect(owner.hand).toEqual([chosen]);
  expect(owner.deck).toHaveLength(1);
});
