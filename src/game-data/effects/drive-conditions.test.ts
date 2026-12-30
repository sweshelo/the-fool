import { afterAll, beforeAll, expect, spyOn, test } from 'bun:test';

const { System, Effect, applyEffectsToCatalog } = await import('@/game-data/effects');
const { createTestContext, createUnit } = await import('@/package/core/testing');
const { Stack } = await import('@/package/core/class/stack');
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

test('サツキは自身も侍の対象に含め、1体ではスピードムーブを得ない', async () => {
  const { core, owner } = setup();
  const satsuki = createUnit(owner, '1-3-205');
  owner.field.push(createUnit(owner, '1-0-009'));
  await core.drive(owner, satsuki);
  expect(satsuki.hasKeyword('消滅効果耐性')).toBe(true);
  expect(satsuki.hasKeyword('行動制限')).toBe(true);
});

test('サツキは自軍の侍が3体なら加護持ちも数え、選べる侍に消滅効果耐性を与える', async () => {
  const { core, owner, opponent } = setup();
  const warded = createUnit(owner, '1-0-010');
  const ally = createUnit(owner, '1-0-010');
  const satsuki = createUnit(owner, '1-3-205');
  owner.field.push(warded, ally);
  const stack = new Stack({ type: '_messageReceived', source: owner, core });
  Effect.keyword(stack, warded, warded, '加護');
  await core.drive(owner, satsuki);
  expect(warded.hasKeyword('消滅効果耐性')).toBe(false);
  expect(ally.hasKeyword('消滅効果耐性')).toBe(true);
  expect(satsuki.hasKeyword('行動制限')).toBe(false);
  Effect.delete(stack, createUnit(opponent), ally);
  await stack.resolve(core);
  expect(owner.field).toContain(ally);
});

test('アークウイングは行動済みの敵が別にいれば未行動のコスト2も消滅させる', async () => {
  const { core, owner, opponent } = setup();
  const expensive = createUnit(opponent, '1-0-009');
  const cheap = createUnit(opponent, '1-3-209');
  opponent.field.push(expensive, cheap);
  await core.drive(owner, createUnit(owner, '1-3-209'));
  expect(opponent.delete).toHaveLength(0);
  expensive.active = false;
  await core.drive(owner, createUnit(owner, '1-3-209'));
  expect(opponent.field).toEqual([expensive]);
  expect(opponent.delete).toEqual([cheap]);
});

test('アークウイングとピヨベビーは加護持ちしかいない場合は表示・選択を行わない', async () => {
  const { core, owner, opponent } = setup();
  const warded = createUnit(opponent, '1-3-030');
  warded.active = false;
  opponent.field.push(warded);
  const stack = new Stack({ type: '_messageReceived', source: opponent, core });
  Effect.keyword(stack, warded, warded, '加護');
  const show = spyOn(System, 'show');
  try {
    await core.drive(owner, createUnit(owner, '1-3-209'));
    await core.drive(owner, createUnit(owner, '1-3-228'));
    expect(show).not.toHaveBeenCalled();
  } finally {
    show.mockRestore();
  }
  expect(warded.hasKeyword('攻撃禁止')).toBe(false);
  expect(opponent.field).toEqual([warded]);
});

test('ピヨベビーは敵1体にターン終了後も残る攻撃禁止を与える', async () => {
  const { core, owner, opponent } = setup();
  const target = createUnit(opponent, '1-0-009');
  const other = createUnit(opponent, '1-3-030');
  opponent.field.push(target, other);
  await core.drive(owner, createUnit(owner, '1-3-228'));
  await new Stack({ type: 'turnEnd', source: owner, core }).resolve(core);
  expect(target.hasKeyword('攻撃禁止')).toBe(true);
  expect(other.hasKeyword('攻撃禁止')).toBe(false);
});

test('フープフェアリーのCP増加は登場時だけ、緑属性のBP補正は両軍の数に追従する', async () => {
  const { core, owner, opponent } = setup();
  const fairy = createUnit(owner, '1-3-029');
  const green = createUnit(owner, '1-3-030');
  const red = createUnit(owner, '1-0-009');
  const enemy = createUnit(opponent, '1-3-030');
  owner.field.push(green, red);
  opponent.field.push(enemy, ...Array.from({ length: 3 }, () => createUnit(opponent, '1-0-009')));
  await core.drive(owner, fairy);
  expect(owner.cp.current).toBe(2);
  expect([fairy.currentBP, green.currentBP, red.currentBP, enemy.currentBP]).toEqual([
    5000, 8000, 6000, 5000,
  ]);
  const fourth = createUnit(owner, '1-0-009');
  await core.drive(owner, fourth);
  expect([fairy.currentBP, green.currentBP]).toEqual([2000, 5000]);
  const stack = new Stack({ type: '_messageReceived', source: owner, core });
  Effect.break(stack, fairy, fourth);
  await stack.resolve(core);
  expect(green.currentBP).toBe(8000);
  expect(owner.cp.current).toBe(2);
});

test('フープフェアリーの登場で同数になった場合は後から劣勢になってもCPを得ない', async () => {
  const { core, owner, opponent } = setup();
  const fairy = createUnit(owner, '1-3-029');
  opponent.field.push(createUnit(opponent, '1-0-009'));
  await core.drive(owner, fairy);
  expect(fairy.currentBP).toBe(2000);
  await core.drive(opponent, createUnit(opponent, '1-0-009'));
  expect(fairy.currentBP).toBe(5000);
  expect(owner.cp.current).toBe(0);
});

for (const count of [2, 3]) {
  test('潔王ヴェルフェゴール自身を含めて味方の巨人が' + count + '体のときの消滅判定', async () => {
    const { core, owner, opponent } = setup();
    const king = createUnit(owner, '2-3-006');
    owner.field.push(...Array.from({ length: count - 1 }, () => createUnit(owner, '1-0-007')));
    opponent.field.push(createUnit(opponent, '1-0-007'));
    await core.drive(owner, king);
    expect(owner.delete.includes(king)).toBe(count === 2);
    expect(owner.field.includes(king)).toBe(count === 3);
  });
}
