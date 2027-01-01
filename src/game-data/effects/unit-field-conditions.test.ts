import { afterAll, beforeAll, expect, test } from 'bun:test';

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
test('ネメシスは悪魔の数に応じて強化され、自身の攻撃でだけ相手のジョーカーゲージを下げる', async () => {
  const { core, owner, opponent } = setup();
  const self = createUnit(owner, '1-3-207');
  const ally = createUnit(owner, '1-1-073');
  owner.field.push(ally);
  opponent.joker.gauge = 13;
  await core.drive(owner, self);
  expect(self.hasKeyword('行動制限')).toBe(false);
  expect(self.currentBP).toBe(6000);
  await new Stack({ type: 'attack', source: owner, target: ally, core }).resolve(core);
  expect(opponent.joker.gauge).toBe(13);
  await new Stack({ type: 'attack', source: owner, target: self, core }).resolve(core);
  expect(opponent.joker.gauge).toBe(8);
});
test('残光の騎士は自身を数えず、味方が離脱すると補正が減る', async () => {
  const { core, owner } = setup();
  const self = createUnit(owner, 'PR-029');
  await core.drive(owner, self);
  expect(self.currentBP).toBe(1000);
  const ally = createUnit(owner, '1-0-009');
  owner.field.push(ally, createUnit(owner, '1-1-002'));
  const stack = new Stack({ type: '_messageReceived', source: owner, core });
  await stack.resolve(core);
  expect(self.currentBP).toBe(5000);
  Effect.bounce(stack, self, ally);
  await stack.resolve(core);
  expect(self.currentBP).toBe(3000);
});
test('炎将アンドラスは自身を含む巨人の数を参照し、攻撃時の強化だけターン終了時に外す', async () => {
  const { core, owner } = setup();
  const self = createUnit(owner, '2-1-102');
  const giant = createUnit(owner, '1-0-007');
  const machine = createUnit(owner, '1-0-009');
  owner.field.push(giant, machine);
  await core.drive(owner, self);
  expect(self.hasKeyword('消滅効果耐性')).toBe(true);
  await new Stack({ type: 'attack', source: owner, target: machine, core }).resolve(core);
  expect(self.currentBP).toBe(7000);
  await new Stack({ type: 'attack', source: owner, target: giant, core }).resolve(core);
  expect([self.currentBP, giant.currentBP, machine.currentBP]).toEqual([8000, 8000, 6000]);
  await new Stack({ type: 'turnEnd', source: owner, core }).resolve(core);
  expect([self.currentBP, giant.currentBP]).toEqual([7000, 7000]);
});
test('アンデッドビルダーは巨人4体で不滅、別の味方がブロックした時も敵1体を沈黙させる', async () => {
  const { owner, opponent, core } = setup();
  const self = createUnit(owner, '1-4-312');
  const other = createUnit(opponent, '1-0-009');
  opponent.field.push(other);
  owner.field.push(createUnit(owner, '1-0-007'), createUnit(owner, '1-0-007'));
  await core.drive(owner, self);
  expect(self.hasKeyword('不滅')).toBe(false);
  const fourth = createUnit(owner, '1-0-007');
  owner.field.push(fourth);
  await new Stack({ type: 'block', source: other, target: fourth, core }).resolve(core);
  expect(other.hasKeyword('沈黙')).toBe(true);
  expect(self.hasKeyword('不滅')).toBe(true);
  const stack = new Stack({ type: '_messageReceived', source: owner, core });
  Effect.break(stack, other, fourth);
  await stack.resolve(core);
  expect(self.hasKeyword('不滅')).toBe(false);
});
test('アメノタヂカラオは敵の行動権の消費と回復に追従する', async () => {
  const { owner, opponent, core } = setup();
  const self = createUnit(owner, '1-2-022');
  const other = createUnit(opponent, '1-0-009');
  opponent.field.push(other);
  await core.drive(owner, self);
  const stack = new Stack({ type: '_messageReceived', source: owner, core });
  Effect.activate(stack, self, other, false);
  await stack.resolve(core);
  expect(self.currentBP).toBe(8000);
  Effect.activate(stack, self, other, true);
  await stack.resolve(core);
  expect(self.currentBP).toBe(5000);
});

for (const purple of [2, 3]) {
  test(
    '幽境のレイシーは登場時の不屈と現在の紫ゲージ・ライフによる補正を区別する 初期紫=' + purple,
    async () => {
      const { owner, core } = setup();
      const self = createUnit(owner, '2-0-127');
      owner.purple = purple;
      owner.life.current = 5;
      await core.drive(owner, self);
      expect(self.hasKeyword('不屈')).toBe(purple === 2);
      expect(self.hasKeyword('無我の境地')).toBe(purple === 3);
      expect(self.currentBP).toBe(8000);
      owner.purple = 5 - purple;
      const stack = new Stack({ type: '_messageReceived', source: owner, core });
      Effect.modifyLife(stack, self, owner, 2);
      await stack.resolve(core);
      expect(self.hasKeyword('不屈')).toBe(purple === 2);
      expect(self.hasKeyword('無我の境地')).toBe(purple === 2);
      expect(self.currentBP).toBe(6000);
    }
  );
}
test('氷刃の侍は味方1体の時だけBPと不屈が同時に有効になる', async () => {
  const { core, owner } = setup();
  const self = createUnit(owner, 'PR-023');
  await core.drive(owner, self);
  expect(self.currentBP).toBe(8000);
  expect(self.hasKeyword('不屈')).toBe(true);
  const ally = createUnit(owner, '1-0-009');
  await core.drive(owner, ally);
  expect(self.currentBP).toBe(5000);
  expect(self.hasKeyword('不屈')).toBe(false);
  const stack = new Stack({ type: '_messageReceived', source: owner, core });
  Effect.break(stack, self, ally);
  await stack.resolve(core);
  expect(self.currentBP).toBe(8000);
  expect(self.hasKeyword('不屈')).toBe(true);
});
