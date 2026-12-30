import { afterAll, beforeAll, expect, spyOn, test } from 'bun:test';

const { System, Effect, applyEffectsToCatalog } = await import('@/game-data/effects');
const { createTestContext, createUnit } = await import('@/package/core/testing');
const { Stack } = await import('@/package/core/class/stack');
const { Evolve } = await import('@/package/core/class/card');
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

test('フンババの登場時に手札にいる獣だけを軽減し、自身を1回強化する', async () => {
  const { core, owner, opponent } = setup();
  const self = createUnit(owner, '2-0-321');
  const beast = createUnit(owner, '1-0-044');
  const evolve = new Evolve(owner, '1-0-025');
  const warrior = createUnit(owner, '1-1-002');
  const other = createUnit(opponent, '1-0-044');
  owner.hand.push(beast, evolve, warrior);
  opponent.hand.push(other);

  await core.drive(owner, self);
  expect(owner.hand.map(card => card.currentCost)).toEqual([1, 2, 2]);
  expect(other.currentCost).toBe(2);
  expect(self.bp).toBe(8000);
  expect(self.hasKeyword('貫通')).toBe(true);

  const later = createUnit(owner, '1-0-044');
  owner.hand.push(later);
  await core.drive(owner, createUnit(owner, '1-0-001'));
  expect(beast.currentCost).toBe(1);
  expect(later.currentCost).toBe(2);
  expect(self.bp).toBe(8000);
});

test('フンババは以降に出た味方の獣だけを強化し、自身が離れても強化は残る', async () => {
  const { core, owner, opponent } = setup();
  const self = createUnit(owner, '2-0-321');
  const beast = createUnit(owner, '1-0-001');
  const warrior = createUnit(owner, '1-3-030');
  const other = createUnit(opponent, '1-0-001');
  await core.drive(owner, self);
  await core.drive(owner, beast);
  await core.drive(owner, warrior);
  await core.drive(opponent, other);
  const stack = new Stack({ type: '_messageReceived', source: owner, core });
  Effect.break(stack, other, self);
  await stack.resolve(core);

  expect(owner.field).not.toContain(self);
  expect(beast.bp).toBe(5000);
  expect(beast.hasKeyword('貫通')).toBe(true);
  expect(warrior.bp).toBe(5000);
  expect(warrior.hasKeyword('貫通')).toBe(false);
  expect(other.bp).toBe(3000);
  expect(other.hasKeyword('貫通')).toBe(false);
});

test('遊撃サジタリウスは自身を含む戦士の数だけ別々の敵を選び、敵の行動権の変化を味方全体のBPに反映する', async () => {
  const { core, owner, opponent } = setup();
  const base = createUnit(owner, '1-1-075');
  const warrior = createUnit(owner, '1-3-030');
  const self = new Evolve(owner, 'PR-152');
  owner.field.push(base, warrior, createUnit(owner, '1-0-009'));
  const first = createUnit(opponent, '1-1-002');
  const second = createUnit(opponent, '1-1-002');
  const third = createUnit(opponent, '1-1-002');
  opponent.field.push(first, second, third);
  await core.drive(owner, self, base);
  expect(opponent.field.map(unit => unit.active)).toEqual([false, false, true]);
  expect(owner.field.map(unit => unit.currentBP)).toEqual([8000, 7000, 8000]);

  const stack = new Stack({ type: '_messageReceived', source: opponent, core });
  Effect.activate(stack, first, first, true);
  await stack.resolve(core);
  expect(self.currentBP).toBe(7000);
  expect(warrior.currentBP).toBe(6000);
  const later = createUnit(owner, '1-1-075');
  await core.drive(owner, later);
  expect(later.currentBP).toBe(5000);
  expect(warrior.currentBP).toBe(6000);

  const removal = new Stack({ type: '_messageReceived', source: opponent, core });
  Effect.break(removal, first, self);
  await removal.resolve(core);
  expect(owner.field).not.toContain(self);
  expect(warrior.currentBP).toBe(warrior.bp);
  expect(later.currentBP).toBe(later.bp);
});

test('遊撃サジタリウスは戦士より対象が少ない場合、加護持ちを除いた分だけ選ぶ', async () => {
  const { core, owner, opponent } = setup();
  const base = createUnit(owner, '1-1-075');
  owner.field.push(base, createUnit(owner, '1-3-030'));
  const warded = createUnit(opponent, '1-1-002');
  const target = createUnit(opponent, '1-1-002');
  opponent.field.push(warded, target);
  const stack = new Stack({ type: '_messageReceived', source: opponent, core });
  Effect.keyword(stack, warded, warded, '加護');

  const self = new Evolve(owner, 'PR-152');
  await core.drive(owner, self, base);
  expect(warded.active).toBe(true);
  expect(target.active).toBe(false);
  expect(self.currentBP).toBe(7000);
});

test('遊撃サジタリウスは選択対象がいなくても即妙の陣を表示し、行動済みの敵を数える', async () => {
  const { core, owner, opponent } = setup();
  const base = createUnit(owner, '1-1-075');
  owner.field.push(base);
  const warded = createUnit(opponent, '1-1-002');
  warded.active = false;
  opponent.field.push(warded);
  const stack = new Stack({ type: '_messageReceived', source: opponent, core });
  Effect.keyword(stack, warded, warded, '加護');
  const self = new Evolve(owner, 'PR-152');
  const show = spyOn(System, 'show');
  try {
    await core.drive(owner, self, base);
    expect(show.mock.calls.map(([, title, description]) => [title, description])).toEqual([
      ['即妙の陣', '味方全体のBP+[敵の行動済ユニット×1000]'],
    ]);
  } finally {
    show.mockRestore();
  }
  expect(self.currentBP).toBe(7000);
});

test('緑湖のアイリスは劣勢で味方1体の基本BPを上げ、人数が並ぶと盾だけが外れる', async () => {
  const { core, owner, opponent } = setup();
  const self = createUnit(owner, '1-3-229');
  const own = createUnit(owner, '1-3-030');
  owner.field.push(own);
  opponent.field.push(
    createUnit(opponent, '1-1-002'),
    createUnit(opponent, '1-1-002'),
    createUnit(opponent, '1-1-002')
  );

  await core.drive(owner, self);
  expect(own.bp).toBe(7000);
  expect(self.bp).toBe(4000);
  expect(own.hasKeyword('秩序の盾')).toBe(true);
  expect(self.hasKeyword('秩序の盾')).toBe(true);
  await core.drive(owner, createUnit(owner, '1-1-002'));
  expect(own.bp).toBe(7000);
  expect(own.hasKeyword('秩序の盾')).toBe(false);
  expect(self.hasKeyword('秩序の盾')).toBe(false);

  await core.drive(opponent, createUnit(opponent, '1-1-002'));
  expect(own.bp).toBe(7000);
  for (const unit of owner.field) expect(unit.hasKeyword('秩序の盾')).toBe(true);
});

test('緑湖のアイリスが同数で登場後、劣勢になると盾だけが有効になる', async () => {
  const { core, owner, opponent } = setup();
  const self = createUnit(owner, '1-3-229');
  opponent.field.push(createUnit(opponent, '1-1-002'));
  await core.drive(owner, self);
  expect(self.bp).toBe(4000);
  expect(self.hasKeyword('秩序の盾')).toBe(false);

  await core.drive(opponent, createUnit(opponent, '1-1-002'));
  expect(self.bp).toBe(4000);
  expect(self.hasKeyword('秩序の盾')).toBe(true);
});
