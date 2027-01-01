import { expect, test } from 'bun:test';
import { prepareInterceptTests, setupIntercept } from './testing/intercept';

const { createUnit } = await import('@/package/core/testing');
const { Effect } = await import('@/game-data/effects');
const { Stack } = await import('@/package/core/class/stack');
const { Intercept } = await import('@/package/core/class/card');

prepareInterceptTests();

test('連合軍盟主・袁紹は自ターン開始時にCP7以上で味方全体を強化する', async () => {
  const { owner, opponent, other, resolve } = setupIntercept('PR-104', '1-3-030', '1-0-009');
  owner.field.push(createUnit(owner, '1-1-002'));
  owner.cp.current = 7;
  await resolve('turnStart', opponent);
  owner.cp.current = 6;
  await resolve('turnStart', owner);
  expect(owner.trigger).toHaveLength(1);
  owner.cp.current = 7;
  await resolve('turnStart', owner);
  expect(owner.field.map(unit => unit.bp)).toEqual([10000, 10000]);
  expect(other.bp).toBe(6000);
});

test('サマー・バケーションは味方だけを強化し行動権を消費する', async () => {
  const { owner, other, resolve } = setupIntercept('1-2-149', '1-3-030', '1-0-009');
  owner.field.push(createUnit(owner, '1-1-002'));
  await resolve('turnStart', owner);
  for (const unit of owner.field) {
    expect(unit.bp).toBe(9000);
    expect(unit.active).toBe(false);
  }
  expect(other.active).toBe(true);
});

test('クレメンテ・アークと神の圧力は両軍に作用する', async () => {
  for (const id of ['1-3-056', '2-0-353']) {
    const { owner, opponent, own, other, resolve } = setupIntercept(id, '1-1-075', '1-0-009');
    await resolve('turnStart', owner);
    if (id === '1-3-056') {
      expect(own.hasKeyword('呪縛')).toBe(true);
      expect(other.hasKeyword('呪縛')).toBe(true);
    } else {
      expect(owner.delete).toEqual([own]);
      expect(opponent.delete).toEqual([other]);
    }
  }
});

test('荒廃に咲く希望は加護を持つ味方を除外し、選べる1体の基本BPを上げる', async () => {
  const { owner, core, own, resolve } = setupIntercept('1-4-066', '1-3-030', '1-0-009');
  Effect.keyword(new Stack({ type: '_messageReceived', source: owner, core }), own, own, '加護');
  await resolve('turnStart', owner);
  expect(owner.trigger).toHaveLength(1);
  const unit = createUnit(owner, '1-1-002');
  owner.field.push(unit);
  await resolve('turnStart', owner);
  expect([own.bp, unit.bp]).toEqual([5000, 8000]);
});

test('黄金色の世界は敵味方の黄が計4体になったら黄以外も含めた味方に付与', async () => {
  const { owner, opponent, other, resolve } = setupIntercept('2-1-139', '1-1-075', '1-1-075');
  owner.field.push(createUnit(owner, '1-3-030'));
  opponent.field.push(createUnit(opponent, '1-1-075'));
  await resolve('turnStart', owner);
  expect(owner.trigger).toHaveLength(1);
  opponent.field.push(createUnit(opponent, '1-1-075'));
  await resolve('turnStart', owner);
  for (const unit of owner.field) {
    expect(unit.hasKeyword('加護')).toBe(true);
    expect(
      unit.delta.some(
        delta =>
          delta.effect.type === 'keyword' &&
          delta.effect.name === '次元干渉' &&
          delta.effect.cost === 3
      )
    ).toBe(true);
  }
  expect(other.hasKeyword('加護')).toBe(false);
});

test('ソロ活動は味方1体だけで基本BPと不屈を与える', async () => {
  for (const solo of [true, false]) {
    const { owner, own, resolve } = setupIntercept('2-1-132', '1-3-030', '1-0-009');
    if (!solo) owner.field.push(createUnit(owner, '1-1-002'));
    await resolve('turnStart', owner);
    expect(own.bp).toBe(solo ? 8000 : 5000);
    expect(own.hasKeyword('不屈')).toBe(solo);
  }
});

test('安らぎの炎は敵ごとの現在BPから3000を超える差だけダメージを与える', async () => {
  const { owner, opponent, own, other, resolve } = setupIntercept('2-1-035', '1-1-002', '1-0-001');
  opponent.field.push(createUnit(opponent, '1-1-073'));
  await resolve('turnStart', owner);
  expect(owner.trigger).toHaveLength(1);
  opponent.field.push(createUnit(opponent, '1-0-009'), createUnit(opponent, '1-1-002'));
  await resolve('turnStart', owner);
  expect(opponent.field.map(unit => unit.currentBP)).toEqual([3000, 2000, 3000, 3000]);
  expect(other.bp).toBe(3000);
  expect(own.currentBP).toBe(5000);
});

test('ムーンブレードはレベル2以上の敵のみ選ぶ', async () => {
  const { owner, opponent, other, resolve } = setupIntercept('2-0-228', '1-0-036', '1-0-009');
  await resolve('turnStart', owner);
  expect(owner.trigger).toHaveLength(1);
  const target = createUnit(opponent, '1-1-002');
  target.lv = 2;
  opponent.field.push(target);
  await resolve('turnStart', owner);
  expect(opponent.field).toEqual([other]);
  expect(opponent.trash).toEqual([target]);
});

test('戦慄の赤い眼は破壊した味方と同じBPまでターン中だけ防御を禁止', async () => {
  const { owner, opponent, other, own, resolve, endTurn } = setupIntercept(
    '1-4-251',
    '1-1-002',
    '1-0-009'
  );
  const equal = createUnit(opponent, '1-3-030');
  opponent.field.push(equal);
  await resolve('turnStart', owner);
  expect(owner.trash).toContain(own);
  expect(equal.hasKeyword('防御禁止')).toBe(true);
  expect(other.hasKeyword('防御禁止')).toBe(false);
  await endTurn();
  expect(equal.hasKeyword('防御禁止')).toBe(false);
});

for (const resist of [true, false]) {
  test(
    'ホワイトアウトはBP8000の敵を破壊できた場合だけ引く（耐性' + (resist ? 'あり' : 'なし') + '）',
    async () => {
      const { core, owner, opponent, other, resolve } = setupIntercept(
        '2-2-050',
        '1-0-036',
        '1-0-009'
      );
      const intercept = new Intercept(owner, '1-0-074');
      owner.deck.push(createUnit(owner), intercept);
      await resolve('turnStart', owner);
      expect(owner.trigger).toHaveLength(1);
      const stack = new Stack({ type: '_messageReceived', source: opponent, core });
      Effect.modifyBP(stack, other, other, 2000, { event: 'turnEnd', count: 1 });
      if (resist) Effect.keyword(stack, other, other, '破壊効果耐性');
      await resolve('turnStart', owner);
      expect(owner.trigger).toHaveLength(0);
      expect(owner.hand.includes(intercept)).toBe(!resist);
      expect(opponent.trash.includes(other)).toBe(!resist);
    }
  );
}
