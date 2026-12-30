import { afterAll, beforeAll, expect, test } from 'bun:test';

const { System, Effect, applyEffectsToCatalog } = await import('@/game-data/effects');
const { createTestContext, createUnit } = await import('@/package/core/testing');
const { Stack } = await import('@/package/core/class/stack');
const { Intercept } = await import('@/package/core/class/card');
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
  const owner = core.getTurnPlayer();
  const opponent = owner.opponent;
  return { core, owner, opponent };
}

test('常夏のサンビスタは自ターンの奇数ラウンドだけ緑のインターセプトを加える', async () => {
  const { core, owner, opponent } = setup();
  const self = createUnit(owner, '1-4-119');
  await core.drive(owner, self);
  expect(self.hasKeyword('不屈')).toBe(true);
  owner.deck.push(createUnit(owner, '1-3-030'), new Intercept(owner, '1-0-074'));
  core.round = 1;
  await new Stack({ type: 'turnEnd', source: owner, core }).resolve(core);
  const green = new Intercept(owner, '1-0-095');
  owner.deck.push(green);
  await new Stack({ type: 'turnEnd', source: opponent, core }).resolve(core);
  core.round = 2;
  await new Stack({ type: 'turnEnd', source: owner, core }).resolve(core);
  expect(owner.hand).toHaveLength(0);
  core.round = 3;
  await new Stack({ type: 'turnEnd', source: owner, core }).resolve(core);
  expect(owner.hand).toEqual([green]);
});

test('YAMABIKOは破壊されたターンだけ敵全体を攻撃禁止にする', async () => {
  const { core, owner, opponent } = setup();
  const self = createUnit(owner, 'PR-094');
  owner.field.push(self);
  opponent.field.push(createUnit(opponent, '1-0-009'), createUnit(opponent, '1-0-009'));
  const stack = new Stack({ type: '_messageReceived', source: owner, core });
  Effect.break(stack, self, self);
  await stack.resolve(core);
  for (const unit of opponent.field) expect(unit.hasKeyword('攻撃禁止')).toBe(true);
  await new Stack({ type: 'turnEnd', source: owner, core }).resolve(core);
  for (const unit of opponent.field) expect(unit.hasKeyword('攻撃禁止')).toBe(false);
});

test('ソードマスターは登場時に秩序の盾を得て自ターン開始時だけ2枚引く', async () => {
  const { core, owner, opponent } = setup();
  const self = createUnit(owner, 'PR-154');
  owner.deck.push(createUnit(owner), createUnit(owner));
  await core.drive(owner, self);
  expect(self.hasKeyword('秩序の盾')).toBe(true);
  await new Stack({ type: 'turnStart', source: opponent, core }).resolve(core);
  expect(owner.hand).toHaveLength(0);
  await new Stack({ type: 'turnStart', source: owner, core }).resolve(core);
  expect(owner.hand).toHaveLength(2);
});

for (const round of [1, 2]) {
  test('ラウンド' + round + 'のRONINとフォックスバンデットの発動条件と失効', async () => {
    const { core, owner, opponent } = setup();
    core.round = round;
    const ronin = createUnit(owner, '1-4-026');
    owner.field.push(ronin, createUnit(owner, '1-4-202'));
    const other = createUnit(opponent, '1-0-009');
    opponent.field.push(other);
    opponent.hand.push(createUnit(opponent), createUnit(opponent));
    await new Stack({ type: 'turnStart', source: owner, core }).resolve(core);
    expect(ronin.currentBP).toBe(round === 1 ? 9000 : 5000);
    expect(ronin.hasKeyword('貫通')).toBe(round === 1);
    expect(other.currentBP).toBe(round === 1 ? 2000 : 6000);
    await new Stack({ type: 'turnEnd', source: owner, core }).resolve(core);
    expect(ronin.hasKeyword('貫通')).toBe(false);
    expect(ronin.currentBP).toBe(5000);
  });
  test('ラウンド' + round + 'のハムレイダーとガネーシャは自分の終了時だけ発動', async () => {
    const { core, owner, opponent } = setup();
    core.round = round;
    owner.field.push(createUnit(owner, '2-3-129'), createUnit(owner, '1-4-013'));
    owner.deck.push(createUnit(owner));
    opponent.deck.push(
      createUnit(opponent),
      createUnit(opponent),
      createUnit(opponent),
      createUnit(opponent)
    );
    const high = createUnit(opponent, '1-0-007');
    const low = createUnit(opponent, '1-0-009');
    opponent.field.push(high, low);
    await new Stack({ type: 'turnEnd', source: opponent, core }).resolve(core);
    expect(opponent.hand).toHaveLength(0);
    expect(opponent.delete).toHaveLength(0);
    await new Stack({ type: 'turnEnd', source: owner, core }).resolve(core);
    expect(owner.hand).toHaveLength(round === 1 ? 1 : 0);
    expect(opponent.delete).toHaveLength(round === 1 ? 0 : 3);
    expect(opponent.hand.includes(low)).toBe(round === 2);
    expect(opponent.field).toContain(high);
  });
}

test('キングバクダルマンは自身も含む珍獣数で攻撃し、自身以外の珍獣だけを破壊する', async () => {
  const { core, owner, opponent } = setup();
  const self = createUnit(owner, '1-4-006');
  const beast = createUnit(owner, '1-0-019');
  const other = createUnit(opponent, '1-0-009');
  owner.field.push(self, beast);
  opponent.field.push(other);
  await new Stack({ type: 'attack', source: owner, target: self, core }).resolve(core);
  expect(owner.field).toEqual([self]);
  expect(other.currentBP).toBe(5000);
  const low = createUnit(opponent, '1-0-001');
  opponent.field.push(low);
  core.round = 1;
  await new Stack({ type: 'turnEnd', source: owner, core }).resolve(core);
  expect(opponent.trash).toContain(low);
  expect(other.currentBP).toBe(6000);
});

for (const prohibited of [false, true]) {
  test('ブラッディ・マリーの狂戦士は攻撃禁止の有無に従う ' + prohibited, async () => {
    const { core, owner, opponent } = setup();
    const unit = createUnit(opponent, '1-1-002');
    opponent.field.push(unit, createUnit(opponent, '2-0-103'));
    opponent.deck.push(createUnit(opponent), createUnit(opponent), createUnit(opponent));
    if (prohibited)
      Effect.keyword(
        new Stack({ type: '_messageReceived', source: owner, core }),
        unit,
        unit,
        '攻撃禁止'
      );
    await core.turnChange();
    expect(unit.hasKeyword('狂戦士')).toBe(true);
    expect(owner.life.current).toBe(prohibited ? 8 : 7);
    expect(unit.active).toBe(prohibited);
  });
}

test('チュパカブラ破壊で敵Lv2だけを破壊し、白浜のオトタチバナは生き残った味方を強化する', async () => {
  const { core, owner, opponent } = setup();
  const beast = createUnit(owner, '1-3-021');
  const own = createUnit(owner, '1-3-030');
  owner.field.push(beast, own, createUnit(owner, 'PR-137'));
  const high = createUnit(opponent, '1-0-009');
  high.lv = 2;
  opponent.field.push(createUnit(opponent, '1-0-009'), high);
  const stack = new Stack({ type: '_messageReceived', source: owner, core });
  Effect.break(stack, high, beast);
  await stack.resolve(core);
  expect(opponent.trash).toEqual([high]);
  expect(own.hasKeyword('不屈')).toBe(true);
});

test('ブラッディ・マリーは味方のBPと狂戦士をターン中だけ付与し、破壊時は敵に5000ダメージ', async () => {
  const { core, owner, opponent } = setup();
  const self = createUnit(owner, '2-0-103');
  const own = createUnit(owner, '1-1-002');
  const other = createUnit(opponent, '1-0-009');
  owner.field.push(own, self);
  opponent.field.push(other);
  await new Stack({ type: 'turnStart', source: owner, core }).resolve(core);
  expect(own.currentBP).toBe(7000);
  expect(own.hasKeyword('狂戦士')).toBe(true);
  await new Stack({ type: 'turnEnd', source: owner, core }).resolve(core);
  expect(own.currentBP).toBe(5000);
  expect(own.hasKeyword('狂戦士')).toBe(false);
  const stack = new Stack({ type: '_messageReceived', source: owner, core });
  Effect.break(stack, other, self);
  await stack.resolve(core);
  expect(other.currentBP).toBe(1000);
});

test('絆の剣士はブロック中に自身も数え、ターン終了でデッキの侍だけ手札に加える', async () => {
  const { core, owner, opponent } = setup();
  const self = createUnit(owner, '2-2-118');
  const other = createUnit(opponent, '1-0-009');
  const card = createUnit(owner, '1-0-010');
  owner.field.push(self, createUnit(owner, '1-0-010'));
  opponent.field.push(other);
  owner.deck.push(createUnit(owner, '1-0-009'), card);
  await new Stack({ type: 'block', source: other, target: self, core }).resolve(core);
  expect(self.currentBP).toBe(8000);
  await new Stack({ type: 'turnEnd', source: owner, core }).resolve(core);
  expect(self.currentBP).toBe(6000);
  expect(owner.hand).toEqual([card]);
});

test('威令フルーレティは自身以外の味方の登場と相手ターン開始時だけ反応する', async () => {
  const { core, owner, opponent } = setup();
  const self = createUnit(owner, 'PR-138');
  const own = createUnit(owner, '1-1-002');
  const other = createUnit(opponent, '1-0-009');
  await core.drive(owner, self);
  await core.drive(owner, own);
  await core.drive(opponent, other);
  expect([self.bp, own.bp, other.bp]).toEqual([5000, 7000, 6000]);
  opponent.cp.current = 1;
  await new Stack({ type: 'turnStart', source: owner, core }).resolve(core);
  expect(opponent.cp.current).toBe(1);
  await new Stack({ type: 'turnStart', source: opponent, core }).resolve(core);
  expect(opponent.cp.current).toBe(2);
});

test('チアマスターは自ターン終了時に敵味方1体ずつの基本BPを上げる', async () => {
  const { core, owner, opponent } = setup();
  const self = createUnit(owner, 'PR-044');
  const other = createUnit(opponent, '1-0-009');
  owner.field.push(self);
  opponent.field.push(other);
  await new Stack({ type: 'turnEnd', source: owner, core }).resolve(core);
  expect([self.bp, other.bp]).toEqual([5000, 7000]);
});
