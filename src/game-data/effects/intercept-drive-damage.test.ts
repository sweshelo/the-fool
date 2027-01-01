import { expect, test } from 'bun:test';
import { prepareInterceptTests, setupIntercept } from './testing/intercept';

const { createUnit } = await import('@/package/core/testing');
const { Effect } = await import('@/game-data/effects');
const { Stack } = await import('@/package/core/class/stack');

prepareInterceptTests();

test('薙ぎ払いはどちらの登場でも敵全体にだけ1000ダメージ', async () => {
  for (const ownTurn of [true, false]) {
    const { owner, opponent, own, other, resolve } = setupIntercept(
      '2-0-137',
      '1-1-002',
      '1-0-009',
      ownTurn
    );
    await resolve('drive', ownTurn ? owner : opponent, ownTurn ? own : other);
    expect([own.currentBP, other.currentBP]).toEqual([5000, 5000]);
  }
});

test('2挺拳銃はコスト2以上の登場個体を破壊し、災厄の火蜂は味方を残して異なる敵2体にダメージ', async () => {
  for (const id of ['PR-128', '1-3-252']) {
    const { owner, opponent, own, resolve } = setupIntercept(id, '1-1-002', '1-0-009');
    opponent.field.push(createUnit(opponent, '1-0-009'), createUnit(opponent, '1-0-009'));
    if (id === 'PR-128') {
      const low = createUnit(owner, '1-3-030');
      owner.field.push(low);
      await resolve('drive', owner, low);
      expect(owner.trigger).toHaveLength(1);
    }
    await resolve('drive', owner, own);
    expect(owner.trash.includes(own)).toBe(id === 'PR-128');
    expect(opponent.field.map(unit => unit.currentBP).sort()).toEqual([1000, 1000, 6000]);
  }
});

for (const lv of [1, 2, 3]) {
  test('ブラッディ・レイン Lv' + lv + 'は同レベル以下の敵だけを対象にする', async () => {
    const { owner, opponent, own, other, card, resolve } = setupIntercept(
      'PR-221',
      '1-1-002',
      '1-0-007'
    );
    card.lv = lv;
    const targets = [other, createUnit(opponent, '1-0-007'), createUnit(opponent, '1-0-007')];
    opponent.field.push(...targets.slice(1));
    for (const [index, unit] of targets.entries()) unit.lv = index + 1;
    await resolve('drive', owner, own);
    for (const [index, unit] of targets.entries()) {
      if (lv === 3) expect(opponent.trash).toContain(unit);
      else expect(unit.currentBP).toBe(index < lv ? 6000 - lv * 2000 : 7000);
    }
  });
}

test('猛犬注意！は緑属性がいる場合に味方全体を強化してから両軍にダメージを与える', async () => {
  const { owner, own, other, resolve } = setupIntercept('2-3-236', '1-1-002', '1-0-009');
  await resolve('drive', owner, own);
  expect(owner.trigger).toHaveLength(1);
  const green = createUnit(owner, '1-3-030');
  owner.field.push(green);
  await resolve('drive', owner, green);
  expect([green.bp, green.currentBP, own.bp, own.currentBP, other.currentBP]).toEqual([
    8000, 5000, 8000, 5000, 3000,
  ]);
});

test('エクスプロージョンは登場した味方以外も選べ、敵の秩序の盾はダメージを防ぐ', async () => {
  const { core, owner, own, other, resolve } = setupIntercept('PR-071', '1-1-002', '1-0-009');
  const entered = createUnit(owner, '1-0-009');
  owner.field.push(entered);
  Effect.keyword(
    new Stack({ type: '_messageReceived', source: owner, core }),
    other,
    other,
    '秩序の盾'
  );
  await resolve('drive', owner, entered);
  expect(owner.trash).toContain(own);
  expect(owner.field).toEqual([entered]);
  expect(other.currentBP).toBe(6000);
});

test('不屈の闘志は赤い味方がいれば沈黙で秩序の盾を無効化してから10000ダメージ', async () => {
  const { core, owner, own, opponent, other, resolve } = setupIntercept(
    'PR-196',
    '1-0-036',
    '1-0-009'
  );
  Effect.keyword(
    new Stack({ type: '_messageReceived', source: owner, core }),
    other,
    other,
    '秩序の盾'
  );
  await resolve('drive', owner, own);
  expect(owner.trigger).toHaveLength(1);
  const red = createUnit(owner, '1-1-002');
  owner.field.push(red);
  await resolve('drive', owner, red);
  expect(opponent.trash).toContain(other);
});

test('富の対価は敵の手札枚数を参照し、強さの代償は2ライフを消費してもゲージを増やさない', async () => {
  for (const id of ['1-4-247', '1-3-248']) {
    const { owner, own, opponent, other, resolve } = setupIntercept(id, '1-1-002', '1-0-007');
    opponent.hand.push(createUnit(opponent), createUnit(opponent));
    owner.joker.gauge = 25;
    await resolve('drive', owner, own);
    expect(other.currentBP).toBe(id === '1-4-247' ? 5000 : 1000);
    expect(owner.life.current).toBe(id === '1-4-247' ? 8 : 6);
    expect(owner.joker.gauge).toBe(25);
  }
});

test('ハードフレイムとハードグラビティはLv1とLv2を分ける', async () => {
  for (const id of ['1-2-082', '2-0-052']) {
    const { owner, own, opponent, other, resolve } = setupIntercept(id, '1-0-009', '1-0-009');
    own.lv = 2;
    other.lv = 2;
    const low = createUnit(opponent, '1-0-009');
    opponent.field.push(low);
    await resolve('drive', owner, own);
    expect(opponent.trash.includes(low)).toBe(id === '1-2-082');
    expect(own.currentBP).toBe(id === '1-2-082' ? 6000 : 1000);
    expect(other.currentBP).toBe(own.currentBP);
  }
});

test('魔王の鍵は悪魔4体以上で発動する', async () => {
  const { owner, own, opponent, other, resolve } = setupIntercept('PR-047', '1-1-073', '1-0-009');
  owner.field.push(createUnit(owner, '1-1-073'), createUnit(owner, '1-1-073'));
  await resolve('drive', owner, own);
  expect(owner.trigger).toHaveLength(1);
  const fourth = createUnit(owner, '1-1-073');
  owner.field.push(fourth);
  await resolve('drive', owner, fourth);
  expect(opponent.trash).toContain(other);
});

test('クリムゾンコンツェルトは開始時の味方数でダメージを固定する', async () => {
  const { owner, own, other, resolve } = setupIntercept('2-2-041', '1-1-073', '1-0-009');
  owner.field.push(createUnit(owner, '1-0-009'));
  await resolve('drive', owner, own);
  expect(owner.trash).toContain(own);
  expect(other.currentBP).toBe(4000);
});
