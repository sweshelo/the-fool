import { afterAll, beforeAll, expect, spyOn, test } from 'bun:test';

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

test('慧眼サジタリウスは青でインターセプトを引き、緑でダメージ前のBPを与えあう', async () => {
  const { core, owner, opponent } = setup();
  const self = createUnit(owner, '1-4-104');
  const target = createUnit(opponent, '1-1-075');
  const intercept = new Intercept(owner, '1-0-074');
  owner.deck.push(createUnit(owner), intercept);
  owner.field.push(createUnit(owner, '1-1-015'), createUnit(owner, '1-3-030'));
  opponent.field.push(target);

  await core.drive(owner, self);
  expect(owner.hand).toEqual([intercept]);
  expect(opponent.field).not.toContain(target);
  expect(self.currentBP).toBe(1000);
});

test('慧眼サジタリウスは敵がいなくても青の効果で引く', async () => {
  const { core, owner } = setup();
  const intercept = new Intercept(owner, '1-0-074');
  owner.deck.push(intercept);
  owner.field.push(createUnit(owner, '1-1-015'), createUnit(owner, '1-3-030'));
  await core.drive(owner, createUnit(owner, '1-4-104'));
  expect(owner.hand).toEqual([intercept]);
});

test('奮迅のレオは黄で敵1体に呪縛を与え、緑でCPを2増やす', async () => {
  const { core, owner, opponent } = setup();
  owner.cp.current = 1;
  owner.field.push(createUnit(owner, '1-1-075'), createUnit(owner, '1-3-030'));
  const target = createUnit(opponent, '1-1-002');
  const other = createUnit(opponent, '1-1-002');
  opponent.field.push(target, other);
  await core.drive(owner, createUnit(owner, '1-4-003'));
  expect(target.hasKeyword('呪縛')).toBe(true);
  expect(other.hasKeyword('呪縛')).toBe(false);
  expect(owner.cp.current).toBe(3);
});

test('奮迅のレオは敵が加護持ちだけの場合も緑の効果を解決する', async () => {
  const { core, owner, opponent } = setup();
  const target = createUnit(opponent, '1-1-002');
  opponent.field.push(target);
  const stack = new Stack({ type: '_messageReceived', source: opponent, core });
  Effect.keyword(stack, target, target, '加護');
  owner.cp.current = 0;
  owner.field.push(createUnit(owner, '1-1-075'), createUnit(owner, '1-3-030'));
  await core.drive(owner, createUnit(owner, '1-4-003'));
  expect(target.hasKeyword('呪縛')).toBe(false);
  expect(owner.cp.current).toBe(2);
});

test('相手の属性ではエレメントが発動しない', async () => {
  const { core, owner, opponent } = setup();
  owner.deck.push(new Intercept(owner, '1-0-074'));
  opponent.field.push(
    createUnit(opponent, '1-1-075'),
    createUnit(opponent, '1-3-030'),
    createUnit(opponent, '1-1-015')
  );
  const show = spyOn(System, 'show');
  try {
    await core.drive(owner, createUnit(owner, '1-4-003'));
    await core.drive(owner, createUnit(owner, '1-4-104'));
    expect(show).not.toHaveBeenCalled();
  } finally {
    show.mockRestore();
  }
});

for (const life of [8, 6, 5, 4, 3, 2, 1]) {
  test(`勇戦の騎士はライフ${life}で条件を満たした効果を全て発動する`, async () => {
    const { core, owner, opponent } = setup();
    const self = createUnit(owner, '2-0-021');
    const own = createUnit(owner, '1-3-030');
    owner.life.current = life;
    owner.field.push(own);
    opponent.field.push(createUnit(opponent, '1-1-002'), createUnit(opponent, '1-0-009'));
    await core.drive(owner, self);

    expect(self.bp).toBe(7000 + (8 - life) * 1000);
    expect(self.hasKeyword('不屈')).toBe(true);
    expect(self.hasKeyword('秩序の盾')).toBe(life <= 5);
    expect(own.hasKeyword('秩序の盾')).toBe(false);
    expect(self.hasKeyword('貫通')).toBe(life <= 3);
    expect(own.hasKeyword('貫通')).toBe(life <= 3);
    for (const unit of opponent.field) {
      expect(unit.hasKeyword('攻撃禁止')).toBe(life === 1);
    }
  });
}

test('キマイラは自身を含む味方の行動制限を外し、行動済みの味方の行動権は戻さない', async () => {
  const { core, owner, opponent } = setup();
  const self = createUnit(owner, '2-2-103');
  const own = createUnit(owner, '1-3-030');
  const other = createUnit(opponent, '1-1-002');
  await core.drive(owner, own);
  await core.drive(opponent, other);
  expect(own.hasKeyword('行動制限')).toBe(true);
  own.active = false;

  await core.drive(owner, self);
  expect(self.hasKeyword('行動制限')).toBe(false);
  expect(own.hasKeyword('行動制限')).toBe(false);
  expect(own.active).toBe(false);
  expect(other.hasKeyword('行動制限')).toBe(true);
});
