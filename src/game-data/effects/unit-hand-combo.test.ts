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
  return { core, owner, opponent, autoResponder };
}
test('ヴェルフェゴールの手札コストは自軍0体、敵2体以上の間だけ3になる', async () => {
  const { core, owner, opponent } = setup();
  const self = createUnit(owner, '1-3-008');
  owner.hand.push(self);
  const stack = new Stack({ type: '_messageReceived', source: owner, core });
  opponent.field.push(createUnit(opponent, '1-0-009'));
  await stack.resolve(core);
  expect(self.currentCost).toBe(5);
  opponent.field.push(createUnit(opponent, '1-1-002'));
  await stack.resolve(core);
  await stack.resolve(core);
  expect(self.currentCost).toBe(3);
  owner.field.push(createUnit(owner, '1-0-009'));
  await stack.resolve(core);
  expect(self.currentCost).toBe(5);
});

test('ヴェルフェゴールは他の味方の攻撃に反応し、自身の破壊で敵のトリガーゾーンを空にする', async () => {
  const { core, owner, opponent } = setup();
  const self = createUnit(owner, '1-3-008');
  const ally = createUnit(owner, '1-1-002');
  const other = createUnit(opponent, '1-0-009');
  owner.field.push(ally);
  opponent.field.push(other);
  opponent.trigger.push(createUnit(opponent), createUnit(opponent));
  await core.drive(owner, self);
  expect(self.hasKeyword('固着')).toBe(true);
  await new Stack({ type: 'attack', source: owner, target: ally, core }).resolve(core);
  expect(other.currentBP).toBe(5000);
  const stack = new Stack({ type: '_messageReceived', source: owner, core });
  Effect.break(stack, other, self);
  await stack.resolve(core);
  expect(opponent.trigger).toHaveLength(0);
  expect(opponent.trash).toHaveLength(2);
});

for (const count of [3, 4]) {
  test(
    'ライジングドラゴンは他の味方ドラゴンで成長し、ドラゴン' + count + '体でのLv3到達を判定する',
    async () => {
      const { core, owner, opponent } = setup();
      const self = createUnit(owner, '1-3-206');
      const other = createUnit(opponent, '1-0-009');
      opponent.field.push(other);
      await core.drive(owner, self);
      await core.drive(opponent, createUnit(opponent, '1-1-075'));
      expect(self.bp).toBe(4000);
      while (owner.field.length < count) await core.drive(owner, createUnit(owner, '1-1-075'));
      expect(self.bp).toBe(4000 + (count - 1) * 2000);
      const stack = new Stack({ type: '_messageReceived', source: owner, core });
      Effect.clock(stack, self, self, 1);
      await stack.resolve(core);
      expect(opponent.field).toHaveLength(2);
      Effect.clock(stack, self, self, 1);
      await stack.resolve(core);
      expect(opponent.field).toHaveLength(count === 4 ? 0 : 2);
    }
  );
}

for (const id of ['2-0-020', '2-0-116']) {
  for (const combo of [false, true]) {
    test(
      id + ' は自身と相手の緑を除外して味方のコスト1以上の緑による連撃を判定する 連撃=' + combo,
      async () => {
        const { core, owner, opponent } = setup();
        const self = createUnit(owner, id);
        const other = createUnit(opponent, '1-3-030');
        await core.drive(opponent, other);
        await core.drive(owner, createUnit(owner, combo ? '1-3-030' : '1-0-009'));
        await core.drive(owner, self);
        if (id === '2-0-020') expect(self.bp).toBe(combo ? 7000 : 4000);
        else expect(other.hasKeyword('攻撃禁止')).toBe(combo);
      }
    );
  }
}
test('残夢のグリーヴァは手札と選べる敵が必要で、起動を連続実行しても支払いとダメージは1回分', async () => {
  const { core, owner, opponent, autoResponder } = setup();
  const self = createUnit(owner, '2-2-028');
  const other = createUnit(opponent, '1-0-009');
  const discard = createUnit(owner, '1-1-002');
  const spare = createUnit(owner, '1-0-009');
  await core.drive(owner, self);
  expect(self.hasKeyword('加護')).toBe(true);
  expect(self.canBoot).toBe(false);
  opponent.field.push(other);
  expect(self.canBoot).toBe(false);
  owner.hand.push(spare, discard);
  expect(self.canBoot).toBe(true);
  autoResponder.setHandler('card', () => [discard.id]);
  const boot = () =>
    core.handleMessage({
      action: { type: 'game', handler: 'core' },
      payload: { type: 'Boot', player: owner.id, target: self },
    });
  await boot();
  expect(self.canBoot).toBe(false);
  await boot();
  expect(owner.hand).toEqual([spare]);
  expect(owner.trash).toContain(discard);
  expect(other.currentBP).toBe(3000);
});
