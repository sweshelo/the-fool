import { afterAll, beforeAll, expect, spyOn, test } from 'bun:test';
import type { Stack as GameStack } from '@/package/core/class/stack';

const { System, Effect, applyEffectsToCatalog, getCardEffect } =
  await import('@/game-data/effects');
const { createTestContext, createUnit } = await import('@/package/core/testing');
const { Stack } = await import('@/package/core/class/stack');
const { Intercept, Trigger } = await import('@/package/core/class/card');
const sleep = System.sleep;

beforeAll(async () => {
  await applyEffectsToCatalog();
  System.sleep = async () => {};
});

afterAll(() => {
  System.sleep = sleep;
});

function setup() {
  const { core, autoResponder } = createTestContext();
  autoResponder.setAutoSelectFirst();
  autoResponder.setHandler('intercept', (_, payload) =>
    payload.choices?.items?.map(item => item.id)
  );
  const owner = core.getTurnPlayer();
  const opponent = owner.opponent;
  const resolve = (
    type: GameStack['type'],
    source: GameStack['source'],
    target?: GameStack['target']
  ) => new Stack({ type, source, target, core }).resolve(core);

  return { core, owner, opponent, resolve };
}

const { postBattle } = await import('@/package/core/operations/battle');

test('SP再録と通常版の7組が同一の効果を参照する', () => {
  for (const [sp, original] of new Map([
    ['SP-004', '1-1-005'],
    ['SP-008', '1-1-009'],
    ['SP-030', '1-1-089'],
    ['SP-032', '1-0-074'],
    ['SP-054', '1-1-073'],
    ['SP-060', '1-1-019'],
    ['SP-063', '1-1-100'],
  ])) {
    expect(getCardEffect(original), original).toBeDefined();
    expect(getCardEffect(sp), sp).toBe(getCardEffect(original));
  }
});

test('ダーティークローとガンスネークは通常の召喚・戦闘を行う', async () => {
  const { core, owner, opponent } = setup();
  const attacker = createUnit(owner, '1-1-002');
  const blocker = createUnit(opponent, '1-1-075');
  await core.drive(owner, attacker);
  await core.drive(opponent, blocker);
  expect(attacker.currentBP).toBe(5000);
  expect(blocker.currentBP).toBe(4000);
  await postBattle(core, attacker, blocker);
  expect(attacker.lv).toBe(2);
  expect(opponent.trash).toContain(blocker);
});

test('総督者ネビロスは自身と敵を数えず、味方の悪魔の出入りに追従し、攻撃時に敵の伏せ札を1枚破壊する', async () => {
  const { core, owner, opponent, resolve } = setup();
  const nebiros = createUnit(owner, 'SP-004');
  const devil = createUnit(owner, '1-1-073');
  opponent.field.push(createUnit(opponent, '1-1-073'));
  await core.drive(owner, nebiros);
  expect(nebiros.hasKeyword('行動制限')).toBe(false);
  expect(nebiros.currentBP).toBe(3000);
  await core.drive(owner, devil);
  expect(nebiros.currentBP).toBe(5000);
  opponent.trigger.push(new Trigger(opponent, '1-1-089'), new Trigger(opponent, 'SP-030'));
  await resolve('attack', owner, nebiros);
  expect(opponent.trigger).toHaveLength(1);
  expect(opponent.trash).toHaveLength(1);
  const stack = new Stack({ type: '_messageReceived', source: owner, core });
  Effect.break(stack, nebiros, devil);
  await stack.resolve(core);
  expect(nebiros.currentBP).toBe(3000);
});

for (const [id, speciesId] of new Map([
  ['SP-008', '1-0-023'],
  ['1-1-019', '1-0-014'],
])) {
  test(id + ' の援軍とサポーターは対象種族だけに適用し、離脱時にBP補正を解除する', async () => {
    const { core, owner, opponent, resolve } = setup();
    const supporter = createUnit(owner, id);
    const ally = createUnit(owner, speciesId);
    const enemy = createUnit(opponent, speciesId);
    const reinforcement = createUnit(owner, speciesId);
    const other = createUnit(owner, '1-0-009');
    owner.deck.push(other, reinforcement);
    owner.field.push(ally);
    opponent.field.push(enemy);
    await core.drive(owner, supporter);
    expect(owner.hand).toEqual([reinforcement]);
    expect(owner.deck).toEqual([other]);
    expect(supporter.currentBP).toBe(id === 'SP-008' ? 5000 : 2000);
    expect(ally.currentBP).toBe(ally.bp + 1000);
    expect(enemy.currentBP).toBe(enemy.bp);
    await resolve('turnEnd', owner);
    expect(ally.currentBP).toBe(ally.bp + 1000);
    const stack = new Stack({ type: '_messageReceived', source: owner, core });
    Effect.break(stack, ally, supporter);
    await stack.resolve(core);
    expect(ally.currentBP).toBe(ally.bp);
  });
}

test('援軍の候補がなくても両効果を一度に表示し、後から登場した珍獣も強化する', async () => {
  const { core, owner } = setup();
  owner.deck.push(createUnit(owner, '1-0-009'));
  const show = spyOn(System, 'show');
  try {
    await core.drive(owner, createUnit(owner, 'SP-060'));
    expect(show.mock.calls.map(([, title, description]) => [title, description])).toEqual([
      ['援軍／珍獣＆サポーター／珍獣', '【珍獣】ユニットを1枚引く\n味方の【珍獣】のBP+1000'],
    ]);
  } finally {
    show.mockRestore();
  }
  expect(owner.hand).toHaveLength(0);
  const beast = createUnit(owner, '1-0-014');
  await core.drive(owner, beast);
  expect(beast.currentBP).toBe(beast.bp + 1000);
});

test('ＩＺＯは自身の攻撃時に限り捨札の侍2枚でBP+4000し、ターン終了時に戻る', async () => {
  const { owner, resolve } = setup();
  const izo = createUnit(owner, '1-1-073');
  const ally = createUnit(owner, '1-1-002');
  owner.field.push(izo, ally);
  owner.trash.push(createUnit(owner, 'SP-054'), createUnit(owner, '1-1-073'), createUnit(owner));
  await resolve('attack', owner, ally);
  expect(izo.currentBP).toBe(2000);
  await resolve('attack', owner, izo);
  expect(izo.currentBP).toBe(6000);
  await resolve('turnEnd', owner);
  expect(izo.currentBP).toBe(2000);
});

test('竜の胎動は味方登場で1枚、味方ドラゴン勝利で2枚を引き、一度に両方は発動しない', async () => {
  const { owner, opponent, resolve } = setup();
  const ally = createUnit(owner, '1-1-002');
  const dragon = createUnit(owner, '1-1-075');
  const enemy = createUnit(opponent, '1-1-075');
  owner.field.push(ally, dragon);
  opponent.field.push(enemy);
  const other = createUnit(owner, '1-1-002');
  owner.deck.push(other, ...Array.from({ length: 3 }, () => createUnit(owner, '1-1-075')));
  owner.trigger.push(new Trigger(owner, 'SP-030'));
  await resolve('drive', opponent, enemy);
  expect(owner.trigger).toHaveLength(1);
  await resolve('drive', owner, ally);
  expect(owner.hand).toHaveLength(1);
  expect(owner.trigger).toHaveLength(0);
  owner.trigger.push(new Trigger(owner, '1-1-089'));
  await resolve('win', enemy, ally);
  await resolve('win', ally, enemy);
  expect(owner.trigger).toHaveLength(1);
  await resolve('win', enemy, dragon);
  expect(owner.hand).toHaveLength(3);
  expect(owner.deck).toEqual([other]);
});

test('英雄の剣は攻撃側・防御側それぞれの味方だけをターン終了まで強化する', async () => {
  const { owner, opponent, resolve } = setup();
  const ally = createUnit(owner, '1-1-002');
  const enemy = createUnit(opponent, '1-1-075');
  owner.field.push(ally);
  opponent.field.push(enemy);
  owner.trigger.push(new Intercept(owner, 'SP-032'));
  await resolve('battle', ally, enemy);
  expect(ally.currentBP).toBe(7000);
  expect(enemy.currentBP).toBe(4000);
  await resolve('turnEnd', owner);
  expect(ally.currentBP).toBe(5000);
  opponent.trigger.push(new Intercept(opponent, '1-0-074'));
  await resolve('battle', ally, enemy);
  expect(ally.currentBP).toBe(5000);
  expect(enemy.currentBP).toBe(6000);
});

test('早撃ち勝負は敵がいなければ消費せず、破壊される側もダメージを受ける前のBPで反撃する', async () => {
  const { owner, opponent, resolve } = setup();
  const ally = createUnit(owner, '1-3-030');
  const enemy = createUnit(opponent, '1-1-075');
  owner.field.push(ally);
  owner.cp.current = 1;
  owner.trigger.push(new Intercept(owner, 'SP-063'));
  await resolve('drive', owner, ally);
  expect(owner.trigger).toHaveLength(1);
  opponent.field.push(enemy);
  await resolve('drive', owner, ally);
  expect(owner.trigger).toHaveLength(0);
  expect(opponent.trash).toContain(enemy);
  expect(ally.currentBP).toBe(1000);
});
