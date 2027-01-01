import { expect, test } from 'bun:test';
import { prepareInterceptTests, setupIntercept } from './testing/intercept';
const { createUnit } = await import('@/package/core/testing');
const { Effect } = await import('@/game-data/effects');
const { Trigger, Intercept } = await import('@/package/core/class/card');
const { Stack } = await import('@/package/core/class/stack');
prepareInterceptTests();

for (const id of ['1-1-091', 'PR-080', '1-0-095', 'PR-207']) {
  test(id + 'の貫通は攻撃勝利時に1点だけ通って失効する', async () => {
    const { core, own, owner, other, opponent, card, endTurn } = setupIntercept(
      id,
      '1-3-030',
      '1-1-075'
    );
    await core.preBattle(own, other);
    expect(owner.trash).toContain(card);
    expect(own.hasKeyword('貫通')).toBe(true);
    expect(own.bp).toBe(id === '1-0-095' ? 6000 : 5000);
    await core.postBattle(own, other);
    expect(opponent.life.current).toBe(7);
    expect(own.hasKeyword('貫通')).toBe(false);
    expect(own.currentBP - own.bp).toBe(id === '1-1-091' ? 1000 : 0);
    await endTurn();
    expect(own.currentBP).toBe(own.bp);
  });
}

for (const attacking of [false, true])
  test('正拳突きは' + (attacking ? '相打ち' : '防御勝利') + 'で貫通しない', async () => {
    const { core, owner, own, other, opponent, autoResponder } = setupIntercept(
      '1-1-091',
      '1-1-002',
      attacking ? '1-0-009' : '1-1-075',
      attacking
    );
    autoResponder.setAutoBlockFirst();
    await core.attack(attacking ? own : other);
    expect(owner.life.current).toBe(8);
    expect(opponent.life.current).toBe(8);
    expect(owner.trash.includes(own)).toBe(attacking);
    expect(opponent.trash).toContain(other);
  });

test('境地・修羅無双は防御時に味方だけをターン中強化する', async () => {
  const { own, other, block, endTurn } = setupIntercept('PR-080', '1-3-030', '1-1-002', false);
  await block();
  expect(own.currentBP).toBe(8000);
  expect(other.currentBP).toBe(5000);
  expect(own.hasKeyword('貫通')).toBe(false);
  await endTurn();
  expect(own.currentBP).toBe(5000);
});
for (const id of ['PR-080', '1-0-095'])
  test(id + 'の戦闘時効果は防御側なら使えない', async () => {
    const { owner, card, battle } = setupIntercept(id, '1-3-030', '1-1-002', false);
    await battle();
    expect(owner.trigger).toContain(card);
  });

for (const id of ['1-2-093', '2-1-129'])
  test(id + 'の不滅は1戦だけで次の攻撃で破壊できる', async () => {
    const { core, owner, own, opponent, other, autoResponder } = setupIntercept(
      '1-2-093',
      '1-0-036',
      '1-0-009',
      false
    );
    if (id === '2-1-129') owner.trigger.splice(0, 1, new Trigger(owner, id));
    own.bp = 4000;
    autoResponder.setAutoBlockFirst();
    await core.attack(other);
    expect(owner.field).toContain(own);
    expect(own.hasKeyword('不滅')).toBe(false);
    const next = createUnit(opponent, '1-0-009');
    opponent.field.push(next);
    await core.attack(next);
    expect(owner.trash).toContain(own);
  });

test('エンパイアソルジャーは味方の戦士が攻撃した時だけ不滅を与える', async () => {
  const { owner, opponent, own, other, resolve } = setupIntercept('1-0-095', '1-0-009', '1-1-002');
  const soldier = createUnit(owner, '2-0-210'),
    warrior = createUnit(owner, '1-1-002');
  owner.field.push(soldier, warrior);
  await resolve('attack', owner, own);
  await resolve('attack', opponent, other);
  expect(own.hasKeyword('不滅')).toBe(false);
  expect(other.hasKeyword('不滅')).toBe(false);
  await resolve('attack', owner, warrior);
  expect(warrior.hasKeyword('不滅')).toBe(true);
  expect(soldier.hasKeyword('不滅')).toBe(false);
});

test('直接攻撃で不滅とブロック不可が切れ、次の攻撃はブロック可能', async () => {
  const { core, owner, opponent, own, other, autoResponder } = setupIntercept(
    '1-0-095',
    '1-1-002',
    '1-0-009'
  );
  owner.field.push(createUnit(owner, '2-0-210'));
  const stack = new Stack({ core, type: '_messageReceived', source: owner });
  Effect.keyword(stack, own, own, '次元干渉', { cost: 0, event: '_postBattle', count: 1 });
  autoResponder.setAutoBlockFirst();
  await core.attack(own);
  expect(opponent.life.current).toBe(7);
  expect(own.hasKeyword('次元干渉')).toBe(false);
  expect(own.hasKeyword('不滅')).toBe(false);
  own.active = true;
  await core.attack(own);
  expect(opponent.life.current).toBe(7);
  expect(own.hasKeyword('不滅')).toBe(false);
  expect(owner.field).toContain(own);
  expect(other.currentBP).toBe(1000);
});

test('戦闘中にブロッカーが離脱しても不滅・貫通だけを失効させる', async () => {
  const { core, owner, opponent, own, other, autoResponder } = setupIntercept(
    '1-1-091',
    '1-3-030',
    '1-0-009'
  );
  owner.field.push(createUnit(owner, '2-0-210'));
  owner.trigger.push(new Intercept(owner, 'PR-070'));
  owner.cp.current = 3;
  autoResponder.setAutoBlockFirst();
  await core.attack(own);
  expect(opponent.trash).toContain(other);
  expect(opponent.life.current).toBe(8);
  expect(own.currentBP).toBe(6000);
  expect(own.hasKeyword('不滅')).toBe(false);
  expect(own.hasKeyword('貫通')).toBe(false);
  expect(own.active).toBe(false);
});

test('ブロック時に攻撃側が手札へ戻ると戦闘を中断して戦闘限定の効果を解除する', async () => {
  const { core, own, owner, other, opponent, autoResponder } = setupIntercept(
    '1-1-091',
    '1-1-002',
    '1-1-077'
  );
  opponent.hand.push(createUnit(opponent), createUnit(opponent));
  autoResponder.setHandler(
    'card',
    (_, payload) => payload.choices?.items?.slice(0, 2).map(item => item.id) ?? []
  );
  autoResponder.setAutoBlockFirst();
  const stack = new Stack({ core, type: '_messageReceived', source: owner });
  Effect.keyword(stack, other, other, '不滅', { event: '_postBattle', count: 1 });
  await core.attack(own);
  expect(owner.hand).toContain(own);
  expect(other.hasKeyword('不滅')).toBe(false);
  expect(opponent.life.current).toBe(8);
});
