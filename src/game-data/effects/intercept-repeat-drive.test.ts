import { expect, test } from 'bun:test';
import { prepareInterceptTests, setupIntercept } from './testing/intercept';

const { createUnit } = await import('@/package/core/testing');

prepareInterceptTests();

test('冥界破は4回目まで公開状態で残り、5回目だけ敵全体の基本BPを下げる', async () => {
  const { owner, own, opponent, other, card, resolve } = setupIntercept(
    'PR-197',
    '1-3-030',
    '1-0-009'
  );
  const second = createUnit(opponent, '1-1-002');
  opponent.field.push(second);
  expect(card.remain).toBe(5);
  expect(card.revealed).toBe(false);
  for (let use = 1; use <= 5; use++) {
    owner.cp.current = card.catalog.cost;
    await resolve('drive', owner, own);
    expect(owner.cp.current).toBe(0);
    expect(own.bp).toBe(5000 + use * 2000);
    if (use < 5) {
      expect(card.remain).toBe(5 - use);
      expect(card.revealed).toBe(true);
      expect(owner.trigger).toContain(card);
      expect([other.bp, second.bp]).toEqual([6000, 5000]);
    }
  }
  expect([other.bp, second.bp]).toEqual([3000, 2000]);
  expect(owner.trigger).toHaveLength(0);
  expect(owner.trash).toContain(card);
  expect(card.remain).toBe(5);
  expect(card.revealed).toBe(false);
});

test('強化装甲は機械の登場と戦闘で回数を共有し、戦闘分だけターン終了時に戻る', async () => {
  const { owner, own, card, resolve, battle, endTurn } = setupIntercept(
    '2-2-036',
    '1-0-009',
    '1-1-002',
    false
  );
  const otherSpecies = createUnit(owner, '1-1-002');
  owner.field.push(otherSpecies);
  await resolve('drive', owner, otherSpecies);
  expect(card.remain).toBe(5);
  await resolve('drive', owner, own);
  expect(card.remain).toBe(4);
  expect(own.bp).toBe(8000);
  owner.cp.current = card.catalog.cost;
  await battle();
  expect(card.remain).toBe(3);
  expect(own.currentBP).toBe(10000);
  await endTurn();
  expect(own.currentBP).toBe(8000);
});

for (const id of ['SP-051', 'PR-097']) {
  test(id + ' は登場した敵の基本BPを下げる', async () => {
    const { owner, own, opponent, other, resolve, card } = setupIntercept(
      id,
      '1-0-036',
      '1-0-009',
      false
    );
    await resolve('drive', owner, own);
    expect(card.remain).toBe(5);
    opponent.hand.push(createUnit(opponent), createUnit(opponent), createUnit(opponent));
    if (id === 'PR-097') {
      await resolve('drive', opponent, other);
      expect(card.remain).toBe(5);
      opponent.hand.pop();
    }
    await resolve('drive', opponent, other);
    expect(other.bp).toBe(4000);
    expect(other.hasKeyword('沈黙')).toBe(id === 'SP-051');
    expect(card.remain).toBe(4);
  });
}

test('華麗なる残像は味方の登場で行動制限を解除し公開して残る', async () => {
  const { owner, card, core } = setupIntercept('PR-143', '1-0-009', '1-1-002');
  const unit = createUnit(owner, '1-1-002');
  await core.drive(owner, unit);
  expect(unit.hasKeyword('行動制限')).toBe(false);
  expect(card.revealed).toBe(true);
  expect(card.remain).toBe(4);
});

test('無限の炎は選んだ敵1体だけに1000ダメージ', async () => {
  const { owner, own, opponent, other, resolve, card } = setupIntercept(
    '1-3-127',
    '1-0-009',
    '1-1-002'
  );
  const second = createUnit(opponent, '1-0-009');
  opponent.field.push(second);
  await resolve('drive', owner, own);
  expect([other.currentBP, second.currentBP]).toEqual([4000, 6000]);
  expect(card.remain).toBe(4);
});

test('永劫の魂は対象がいないと消費せず、レベル2以上の敵だけを選ぶ', async () => {
  const { owner, own, opponent, other, resolve, card } = setupIntercept(
    '1-3-129',
    '1-0-036',
    '1-1-002'
  );
  await resolve('drive', owner, own);
  expect(card.remain).toBe(5);
  const high = createUnit(opponent, '1-0-009');
  high.lv = 2;
  opponent.field.push(high);
  await resolve('drive', owner, own);
  expect(opponent.field).toEqual([other]);
  expect(card.remain).toBe(4);
});

test('レイニーブレイズは登場した味方を除く両軍にダメージを与える', async () => {
  const { owner, own, other, resolve, card } = setupIntercept('2-0-345', '1-0-009', '1-1-002');
  const ally = createUnit(owner, '1-0-009');
  owner.field.push(ally);
  await resolve('drive', owner, own);
  expect([own.currentBP, ally.currentBP, other.currentBP]).toEqual([6000, 5000, 4000]);
  expect(card.remain).toBe(4);
});

test('永遠の光はCP不足時には回数を消費せず、敵1体の行動権を消費する', async () => {
  const { owner, own, other, resolve, card } = setupIntercept('1-3-128', '1-1-075', '1-0-009');
  owner.cp.current = 2;
  await resolve('drive', owner, own);
  expect(card.remain).toBe(5);
  owner.cp.current = 3;
  await resolve('drive', owner, own);
  expect(other.active).toBe(false);
  expect(card.remain).toBe(4);
  expect(owner.cp.current).toBe(0);
});
