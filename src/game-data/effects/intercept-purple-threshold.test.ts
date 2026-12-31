import { expect, test } from 'bun:test';
import { prepareInterceptTests, setupIntercept } from './testing/intercept';

const { createUnit } = await import('@/package/core/testing');
const { Effect } = await import('@/game-data/effects');
const { Stack } = await import('@/package/core/class/stack');

prepareInterceptTests();

for (const purple of [2, 3]) {
  test('魔人の羽化は紫' + purple + 'で味方のBPだけをターン終了まで強化する', async () => {
    const { owner, own, other, battle, endTurn } = setupIntercept(
      '2-0-069',
      '2-0-031',
      '1-0-009',
      false
    );
    owner.purple = purple;
    await battle();
    expect([own.currentBP, other.currentBP]).toEqual([purple === 2 ? 8000 : 10000, 6000]);
    expect(owner.purple).toBe(purple);
    await endTurn();
    expect(own.currentBP).toBe(6000);
  });
  test('ラベンダーの大地は紫' + purple + 'で回復対象が変わる', async () => {
    const { owner, own, other, opponent, resolve } = setupIntercept(
      '2-0-144',
      '2-0-031',
      '1-0-009',
      false
    );
    const ally = createUnit(owner, '1-0-009');
    owner.field.push(ally);
    owner.purple = purple;
    own.active = false;
    ally.active = false;
    await resolve('attack', opponent, other);
    expect([own.active, ally.active]).toEqual([true, purple === 3]);
  });
  test('月想の眠り姫は紫' + purple + 'でランダム2体と全体を切り替える', async () => {
    const { owner, own, opponent, resolve } = setupIntercept('SP-044', '2-0-031', '1-0-009');
    opponent.field.push(createUnit(opponent, '1-1-002'), createUnit(opponent, '1-0-001'));
    owner.purple = purple;
    await resolve('attack', owner, own);
    expect(opponent.field.filter(unit => !unit.active)).toHaveLength(purple === 2 ? 2 : 3);
  });
  test(
    'ヴィランズ・オンスロートは紫' + purple + 'で味方と敵を1体ずつ選んでダメージを与える',
    async () => {
      const { owner, own, other, opponent, resolve } = setupIntercept(
        '2-1-148',
        '2-0-031',
        '1-0-007'
      );
      owner.purple = purple;
      await resolve('drive', owner, own);
      expect(owner.field.length).toBe(purple === 2 ? 1 : 0);
      expect(other.currentBP).toBe(purple === 2 ? 4000 : 1000);
      expect(opponent.field).toHaveLength(1);
    }
  );
}

test('魔道の誘いは紫2ならLv3、紫3ならLv2以上から選ぶ', async () => {
  const { owner, own, opponent, other, resolve } = setupIntercept('2-0-146', '2-0-031', '1-0-009');
  owner.purple = 2;
  other.lv = 2;
  await resolve('drive', owner, own);
  expect(owner.trigger).toHaveLength(1);
  owner.purple = 3;
  await resolve('drive', owner, own);
  expect(opponent.trash).toContain(other);
});

test('絶対防衛戦線はブロックした味方だけを紫の数だけ強化する', async () => {
  const { owner, own, block, endTurn } = setupIntercept('2-3-048', '2-0-031', '1-0-009', false);
  owner.purple = 0;
  await block();
  expect(owner.trigger).toHaveLength(1);
  owner.purple = 5;
  await block();
  expect(own.currentBP).toBe(16000);
  expect(owner.purple).toBe(5);
  await endTurn();
  expect(own.currentBP).toBe(6000);
});

for (const id of ['2-0-065', '2-0-370', '2-0-147', '2-0-149', '2-2-148']) {
  test(id + ' は紫3以上の登場時に効果と1ドローを行い、紫は消費しない', async () => {
    const { owner, own, other, opponent, resolve, endTurn } = setupIntercept(
      id,
      '2-0-031',
      '1-0-009'
    );
    const draw = createUnit(owner, '1-1-002');
    owner.deck.push(draw);
    owner.purple = 2;
    await resolve('drive', owner, own);
    expect(owner.trigger).toHaveLength(1);
    owner.purple = 3;
    if (id === '2-0-370') {
      const red = createUnit(owner, '1-1-002');
      owner.field.push(red);
      await resolve('drive', owner, red);
      expect(owner.trigger).toHaveLength(1);
    }
    await resolve('drive', owner, own);
    expect(owner.hand).toEqual([draw]);
    expect(owner.purple).toBe(3);
    switch (id) {
      case '2-0-065':
        expect(own.bp).toBe(8000);
        break;
      case '2-0-370':
        expect(own.hasKeyword('加護')).toBe(true);
        break;
      case '2-0-147':
        expect(opponent.hand).toContain(other);
        break;
      case '2-0-149':
        expect(other.active).toBe(false);
        break;
      case '2-2-148':
        expect(other.currentBP).toBe(3000);
        await endTurn();
        expect(other.currentBP).toBe(6000);
        break;
    }
  });
}
test('毒の煙霧は味方の攻撃時にレベル2以上の敵を破壊して1枚引く', async () => {
  const { owner, own, opponent, other, resolve } = setupIntercept('2-0-068', '2-0-029', '1-0-009');
  owner.purple = 3;
  owner.deck.push(createUnit(owner));
  await resolve('attack', owner, own);
  expect(owner.trigger).toHaveLength(1);
  other.lv = 2;
  await resolve('attack', owner, own);
  expect(opponent.trash).toContain(other);
  expect(owner.hand).toHaveLength(1);
});
test('力の爪痕は味方の破壊時に敵1体を破壊して引く', async () => {
  const { owner, own, opponent, other, core } = setupIntercept('2-0-366', '2-0-031', '1-0-009');
  owner.purple = 3;
  owner.deck.push(createUnit(owner));
  const stack = new Stack({ type: '_messageReceived', source: other, core });
  Effect.break(stack, other, own);
  await stack.resolve(core);
  expect(opponent.trash).toContain(other);
  expect(owner.hand).toHaveLength(1);
  expect(owner.purple).toBe(3);
});
