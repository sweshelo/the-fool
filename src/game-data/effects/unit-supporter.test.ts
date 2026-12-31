import { afterAll, beforeAll, expect, test } from 'bun:test';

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
  return { core, owner, opponent, autoResponder };
}
test('ギガンテスは自身と味方の巨人だけを継続強化し、沈黙で補正を解除する', async () => {
  const { core, owner, opponent } = setup();
  const self = createUnit(owner, '1-3-102');
  const giant = createUnit(owner, '1-0-007');
  const other = createUnit(opponent, '1-0-007');
  const machine = createUnit(owner, '1-0-009');
  owner.field.push(giant, machine);
  opponent.field.push(other);
  await core.drive(owner, self);
  const stack = new Stack({ type: '_messageReceived', source: owner, core });
  await stack.resolve(core);
  expect(self.hasKeyword('固着')).toBe(true);
  expect([self.currentBP, giant.currentBP, machine.currentBP, other.currentBP]).toEqual([
    5000, 8000, 6000, 7000,
  ]);
  Effect.keyword(stack, other, self, '沈黙');
  await stack.resolve(core);
  expect([self.currentBP, giant.currentBP]).toEqual([4000, 7000]);
});
test('粛清の聖騎士はブロック時の捨札補正だけターン終了時に失う', async () => {
  const { core, owner, opponent } = setup();
  const self = createUnit(owner, '1-2-108');
  const ally = createUnit(owner, '1-1-002');
  const other = createUnit(opponent, '1-0-009');
  owner.field.push(ally);
  opponent.field.push(other);
  owner.trash.push(createUnit(owner), createUnit(owner));
  await core.drive(owner, self);
  await new Stack({ type: 'block', source: other, target: self, core }).resolve(core);
  expect([self.currentBP, ally.currentBP]).toEqual([7000, 7000]);
  await new Stack({ type: 'turnEnd', source: opponent, core }).resolve(core);
  expect([self.currentBP, ally.currentBP]).toEqual([6000, 7000]);
});
test('ロイヤルソルジャーは後から出た戦士も強化し、離脱で自身の付与分だけを解除する', async () => {
  const { owner, core } = setup();
  const self = createUnit(owner, '1-3-210');
  const ally = createUnit(owner, '1-1-002');
  await core.drive(owner, self);
  await core.drive(owner, ally);
  expect(ally.currentBP).toBe(6000);
  expect(ally.hasKeyword('不屈')).toBe(true);
  const stack = new Stack({ type: '_messageReceived', source: owner, core });
  Effect.break(stack, ally, self);
  await stack.resolve(core);
  expect(ally.currentBP).toBe(5000);
  expect(ally.hasKeyword('不屈')).toBe(false);
});
test('デモンフィストは赤の味方だけを強化し、攻撃時にトリガー1枚と敵全体を攻撃する', async () => {
  const { core, owner, opponent } = setup();
  const self = new Evolve(owner, '2-0-003');
  const red = createUnit(owner, '1-0-009');
  const green = createUnit(owner, '1-3-030');
  owner.field.push(self, red, green);
  opponent.field.push(createUnit(opponent, '1-0-009'), createUnit(opponent, '1-1-002'));
  opponent.trigger.push(createUnit(opponent), createUnit(opponent));
  await new Stack({ type: 'attack', source: owner, target: self, core }).resolve(core);
  expect([red.currentBP, green.currentBP]).toEqual([7000, 5000]);
  expect(opponent.trigger).toHaveLength(1);
  expect(opponent.field.map(unit => unit.currentBP)).toEqual([4000, 3000]);
});
test('コッコとロイドは味方の珍獣数が増減してもBPを重複させない', async () => {
  const { owner, core } = setup();
  const self = createUnit(owner, '2-1-018');
  const ally = createUnit(owner, '1-0-003');
  await core.drive(owner, self);
  expect(self.currentBP).toBe(4000);
  owner.field.push(ally);
  const stack = new Stack({ type: '_messageReceived', source: owner, core });
  await stack.resolve(core);
  await stack.resolve(core);
  expect([self.currentBP, ally.currentBP]).toEqual([5000, 5000]);
  Effect.break(stack, self, ally);
  await stack.resolve(core);
  expect(self.currentBP).toBe(4000);
});
test('熱愛のフェリアは緑の味方を強化し、登場した敵だけを弱体化して行動制限を解除する', async () => {
  const { owner, core, opponent } = setup();
  const self = createUnit(owner, '1-2-123');
  const other = createUnit(opponent, '1-0-009');
  await core.drive(owner, self);
  await core.drive(opponent, other);
  expect([self.bp, self.currentBP, other.bp]).toEqual([6000, 7000, 5000]);
  expect(other.hasKeyword('行動制限')).toBe(false);
});
test('プリムラは悪魔を強化し、被弾した時だけ選択したユニットをレベルアップする', async () => {
  const { owner, core, opponent, autoResponder } = setup();
  const self = createUnit(owner, '1-3-111');
  const other = createUnit(opponent, '1-0-009');
  opponent.field.push(other);
  await core.drive(owner, self);
  expect(self.currentBP).toBe(4000);
  autoResponder.setHandler('unit', () => [other.id]);
  await new Stack({ type: 'playerAttack', source: self, target: opponent, core }).resolve(core);
  expect(other.lv).toBe(1);
  await new Stack({ type: 'playerAttack', source: other, target: owner, core }).resolve(core);
  expect(other.lv).toBe(2);
});
for (const yellow of [1, 2]) {
  test(
    '奉仕少女セツナは先に黄が' +
      yellow +
      '体の場で、条件を満たせば自身以外の2体を行動済みにして回復する',
    async () => {
      const { owner, core } = setup();
      owner.life.current = 6;
      const self = createUnit(owner, 'PR-060');
      const first = createUnit(owner, '1-1-075');
      const second = createUnit(owner, yellow === 2 ? '1-1-075' : '1-1-002');
      owner.field.push(first, second);
      await core.drive(owner, self);
      expect(self.currentBP).toBe(3000);
      expect(self.active).toBe(true);
      expect([first.active, second.active]).toEqual([yellow === 1, yellow === 1]);
      expect(owner.life.current).toBe(yellow === 2 ? 7 : 6);
    }
  );
}
