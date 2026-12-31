import { expect, test } from 'bun:test';
import { prepareInterceptTests, setupIntercept } from './testing/intercept';

const { createUnit } = await import('@/package/core/testing');
const { Effect } = await import('@/game-data/effects');
const { Stack } = await import('@/package/core/class/stack');

prepareInterceptTests();

test('全身凶器は新しく出た味方の行動制限を解除し、基本BPと防御禁止を残す', async () => {
  const { owner, own, core, endTurn } = setupIntercept('PR-095', '1-0-009', '1-1-002');
  const target = createUnit(owner, '1-1-002');
  await core.drive(owner, target);
  expect(target.hasKeyword('行動制限')).toBe(false);
  await endTurn();
  expect(target.bp).toBe(8000);
  expect(target.hasKeyword('防御禁止')).toBe(true);
  expect(own.hasKeyword('防御禁止')).toBe(false);
  expect([owner.life.current, owner.joker.gauge]).toEqual([7, 0]);
});

test('消えない星の対象は相手の消滅効果を防ぐ', async () => {
  const { core, owner, own, other, opponent, resolve } = setupIntercept(
    '2-0-049',
    '1-0-009',
    '1-1-002'
  );
  await resolve('drive', owner, own);
  const stack = new Stack({ type: '_messageReceived', source: opponent, core });
  Effect.delete(stack, other, own);
  await stack.resolve(core);
  expect(own.bp).toBe(7000);
  expect(owner.field).toContain(own);
});

test('ガンマバーストは手札に戻した味方と同コストまで行動権を消費する', async () => {
  const { owner, own, opponent, other, resolve } = setupIntercept('2-2-045', '1-1-075', '1-0-001');
  const expensive = createUnit(opponent, '1-1-002');
  opponent.field.push(expensive);
  await resolve('drive', owner, own);
  expect(owner.hand[0]?.catalogId).toBe(own.catalogId);
  expect([other.active, expensive.active]).toEqual([false, true]);
});

test('ビブリオフィリアは青の味方がいる時に限りライフを奪う', async () => {
  const { owner, own, opponent, resolve } = setupIntercept('2-3-237', '1-1-075', '1-1-002');
  owner.life.current = 6;
  await resolve('drive', owner, own);
  expect(owner.trigger).toHaveLength(1);
  owner.field.push(createUnit(owner, '1-0-036'));
  await resolve('drive', owner, own);
  expect([owner.life.current, opponent.life.current]).toEqual([7, 7]);
});

test('絶対零度はレベル2以上の敵味方を破壊し、破壊効果耐性を尊重する', async () => {
  const { core, owner, own, opponent, other, resolve } = setupIntercept(
    'PR-073',
    '1-0-036',
    '1-1-002'
  );
  const protectedUnit = createUnit(opponent, '1-0-009');
  const low = createUnit(opponent, '1-0-001');
  opponent.field.push(protectedUnit, low);
  own.lv = 2;
  other.lv = 3;
  protectedUnit.lv = 2;
  Effect.keyword(
    new Stack({ type: '_messageReceived', source: opponent, core }),
    protectedUnit,
    protectedUnit,
    '破壊効果耐性'
  );
  await resolve('drive', owner, own);
  expect(owner.field).toHaveLength(0);
  expect(opponent.field).toEqual([protectedUnit, low]);
});

for (const fixed of [false, true]) {
  test('雷光纏いし炎の竜は手札に戻す処理の後で場に残った敵を焼く 固着=' + fixed, async () => {
    const { core, owner, own, opponent, other, resolve } = setupIntercept(
      '2-1-140',
      '1-1-075',
      '1-1-002'
    );
    await resolve('drive', owner, own);
    expect(owner.trigger).toHaveLength(1);
    owner.field.push(createUnit(owner, '1-0-001'));
    const second = createUnit(opponent, '1-0-009');
    opponent.field.push(second);
    if (fixed)
      Effect.keyword(
        new Stack({ type: '_messageReceived', source: opponent, core }),
        other,
        other,
        '固着'
      );
    await resolve('drive', owner, own);
    expect(second.currentBP).toBe(4000);
    if (fixed) expect(other.currentBP).toBe(3000);
    else expect(opponent.hand[0]?.catalogId).toBe(other.catalogId);
  });
}

test('終末の日は相手の登場時にも全体を消滅させ、自傷でゲージを増やさない', async () => {
  const { owner, other, opponent, resolve } = setupIntercept(
    '1-4-060',
    '1-1-075',
    '1-1-002',
    false
  );
  owner.joker.gauge = 20;
  await resolve('drive', opponent, other);
  expect(owner.field.length + opponent.field.length).toBe(0);
  expect([owner.life.current, owner.joker.gauge]).toEqual([5, 20]);
});

test('天災の孤島は選んだ敵1体だけを残し、他の敵の数だけ自傷する', async () => {
  const { owner, own, opponent, other, resolve } = setupIntercept('1-4-241', '1-0-009', '1-1-002');
  opponent.field.push(createUnit(opponent, '1-0-001'), createUnit(opponent, '1-0-009'));
  await resolve('drive', owner, own);
  expect(owner.field).toHaveLength(0);
  expect(opponent.field).toEqual([other]);
  expect([owner.life.current, owner.joker.gauge]).toEqual([6, 0]);
});

for (const lv of [1, 2, 3]) {
  test('白き月は両軍のコスト' + lv + '以下を手札に戻す', async () => {
    const { owner, own, opponent, card, resolve } = setupIntercept('2-3-148', '1-1-075', '1-0-001');
    card.lv = lv;
    opponent.field.push(...['1-1-002', '1-0-009', '1-0-007'].map(id => createUnit(opponent, id)));
    await resolve('drive', owner, own);
    expect(owner.hand).toHaveLength(1);
    expect(opponent.hand).toHaveLength(lv);
    expect(opponent.field.every(unit => unit.catalog.cost > lv)).toBe(true);
  });
}

test('勝負どころは劣勢の時だけ味方の数だけ自傷し、赤の味方だけ行動制限を解除する', async () => {
  const { owner, own, other, core } = setupIntercept('2-1-038', '1-0-009', '1-1-002');
  const yellow = createUnit(owner, '1-1-075');
  await core.drive(owner, yellow);
  expect(owner.trigger).toHaveLength(1);
  owner.life.current = 7;
  const red = createUnit(owner, '1-1-002');
  await core.drive(owner, red);
  expect([owner.life.current, owner.joker.gauge]).toEqual([4, 0]);
  expect(red.hasKeyword('行動制限')).toBe(false);
  expect(yellow.hasKeyword('行動制限')).toBe(true);
  for (const unit of [own, red, yellow, other]) expect(unit.hasKeyword('防御禁止')).toBe(true);
});

test('静寂の湖は敵味方で9体目の登場に反応する', async () => {
  const { owner, other, opponent, resolve } = setupIntercept(
    '1-3-257',
    '1-1-075',
    '1-1-002',
    false
  );
  for (const player of [owner, opponent])
    while (player.field.length < 4) player.field.push(createUnit(player, '1-0-001'));
  await resolve('drive', opponent, other);
  expect(owner.trigger).toHaveLength(1);
  const ninth = createUnit(opponent, '1-1-002');
  opponent.field.push(ninth);
  await resolve('drive', opponent, ninth);
  expect([owner.hand.length, opponent.hand.length]).toEqual([4, 5]);
});

test('自宅待機は相手ライフ7以下で敵1体を手札に戻して相手を回復する', async () => {
  const { owner, own, opponent, other, resolve } = setupIntercept('PR-121', '1-1-075', '1-1-002');
  await resolve('drive', owner, own);
  expect(owner.trigger).toHaveLength(1);
  opponent.life.current = 7;
  await resolve('drive', owner, own);
  expect(opponent.life.current).toBe(8);
  expect(opponent.hand[0]?.catalogId).toBe(other.catalogId);
});
