import { expect, test } from 'bun:test';
import { prepareInterceptTests, setupIntercept } from './testing/intercept';

const { createUnit } = await import('@/package/core/testing');
const { Effect } = await import('@/game-data/effects');
const { Stack } = await import('@/package/core/class/stack');

prepareInterceptTests();

for (const lv of [1, 2, 3]) {
  test(
    '大自然の仲間達は登場個体でなくインターセプトのLv' + lv + 'と残デッキ枚数を使う',
    async () => {
      const { owner, card, own, resolve } = setupIntercept('PR-098', '1-3-030', '1-0-009');
      card.lv = lv;
      owner.field.push(createUnit(owner, '1-1-002'));
      await resolve('drive', owner, own);
      expect(owner.trigger).toHaveLength(1);
      owner.deck.push(createUnit(owner), createUnit(owner), createUnit(owner));
      await resolve('drive', owner, own);
      const bp = lv === 3 ? 5600 : 5300;
      expect(owner.field.map(unit => unit.bp)).toEqual([bp, bp]);
    }
  );
}
test('戴冠式は緑属性の登場だけに反応して不屈と貫通を与える', async () => {
  const { owner, own, resolve } = setupIntercept('1-4-269', '1-3-030', '1-0-009');
  const red = createUnit(owner, '1-1-002');
  owner.field.push(red);
  await resolve('drive', owner, red);
  expect(owner.trigger).toHaveLength(1);
  await resolve('drive', owner, own);
  expect(own.hasKeyword('不屈')).toBe(true);
  expect(own.hasKeyword('貫通')).toBe(true);
  expect(red.hasKeyword('貫通')).toBe(false);
});

for (const id of ['1-3-268', '1-2-100', 'PR-141', '1-2-142']) {
  test(id + ' は登場した味方にだけキーワードを与える', async () => {
    const { owner, own, opponent, other, resolve } = setupIntercept(
      id,
      id === '1-2-142' ? '1-1-075' : '1-3-030',
      '1-0-009'
    );
    const second = createUnit(owner, '1-1-002');
    owner.field.push(second);
    await resolve('drive', opponent, other);
    expect(owner.trigger).toHaveLength(1);
    await resolve('drive', owner, own);
    expect(second.delta).toHaveLength(0);
    switch (id) {
      case '1-3-268':
        expect(own.hasKeyword('秩序の盾')).toBe(true);
        break;
      case '1-2-100':
        expect(own.hasKeyword('不屈')).toBe(true);
        break;
      case 'PR-141':
        expect(own.hasKeyword('加護')).toBe(true);
        expect(own.hasKeyword('無我の境地')).toBe(true);
        break;
      case '1-2-142':
        expect(
          own.delta.some(
            delta =>
              delta.effect.type === 'keyword' &&
              delta.effect.name === '次元干渉' &&
              delta.effect.cost === 3
          )
        ).toBe(true);
        break;
    }
  });
}

test('武の化身・呂布は新しく出た味方の行動制限を解除し、ターン中だけBPを上げる', async () => {
  const { owner, own, core, endTurn } = setupIntercept('PR-103', '1-3-030', '1-0-009');
  const target = createUnit(owner, '1-1-002');
  await core.drive(owner, target);
  expect(target.hasKeyword('行動制限')).toBe(false);
  expect(target.currentBP).toBe(15000);
  expect(own.currentBP).toBe(5000);
  await endTurn();
  expect(target.currentBP).toBe(5000);
});

test('新センターポジションは5体目が登場して初めて全味方を強化する', async () => {
  const { owner, own, resolve } = setupIntercept('2-0-048', '1-3-030', '1-0-009');
  while (owner.field.length < 4) owner.field.push(createUnit(owner, '1-3-030'));
  await resolve('drive', owner, own);
  expect(owner.trigger).toHaveLength(1);
  const last = createUnit(owner, '1-3-030');
  owner.field.push(last);
  await resolve('drive', owner, last);
  expect(owner.field.map(unit => unit.bp)).toEqual([8000, 8000, 8000, 8000, 8000]);
});

test('避暑地は現在BPではなく基本BPを倍にして不屈を与え行動権を消費する', async () => {
  const { owner, own, resolve, core } = setupIntercept('2-0-361', '1-3-030', '1-0-009');
  Effect.modifyBP(new Stack({ type: '_messageReceived', source: owner, core }), own, own, 2000, {
    event: 'turnEnd',
    count: 1,
  });
  await resolve('drive', owner, own);
  expect(own.bp).toBe(10000);
  expect(own.currentBP).toBe(12000);
  expect(own.active).toBe(false);
  expect(own.hasKeyword('不屈')).toBe(true);
});

test('オーディションは3体以上で最低BPが並ぶとき1体だけを強化する', async () => {
  const { owner, own, resolve } = setupIntercept('1-4-240', '1-0-009', '1-0-009');
  owner.field.push(createUnit(owner, '1-3-030'));
  await resolve('drive', owner, own);
  expect(owner.trigger).toHaveLength(1);
  const last = createUnit(owner, '1-1-002');
  owner.field.push(last);
  await resolve('drive', owner, last);
  expect(own.bp).toBe(6000);
  expect(owner.field.map(unit => unit.bp).sort()).toEqual([5000, 6000, 8000]);
});

test('漢の憩い場はコスト1以下の登場でコスト2以上だけを一時強化する', async () => {
  const { owner, own, resolve, endTurn } = setupIntercept('2-1-135', '1-1-002', '1-0-009');
  await resolve('drive', owner, own);
  expect(owner.trigger).toHaveLength(1);
  const low = createUnit(owner, '1-3-030');
  owner.field.push(low);
  await resolve('drive', owner, low);
  expect(own.currentBP).toBe(8000);
  expect(low.currentBP).toBe(5000);
  await endTurn();
  expect(own.currentBP).toBe(5000);
});

test('いつか私もは敵全体を強化してから敵の数に応じて登場個体だけを強化する', async () => {
  const { owner, opponent, own, resolve } = setupIntercept('1-4-324', '1-1-002', '1-0-009');
  opponent.field.push(createUnit(opponent, '1-0-009'));
  await resolve('drive', owner, own);
  expect(opponent.field.map(unit => unit.bp)).toEqual([7000, 7000]);
  expect(own.bp).toBe(7000);
});
