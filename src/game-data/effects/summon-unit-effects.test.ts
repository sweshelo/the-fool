import { expect, test } from 'bun:test';
import { prepareInterceptTests } from './testing/intercept';
const { createUnit, createTestContext } = await import('@/package/core/testing');
const { Effect } = await import('@/game-data/effects');
const { Stack } = await import('@/package/core/class/stack');
const { Evolve } = await import('@/package/core/class/card');
prepareInterceptTests();

function setup() {
  const { core, autoResponder } = createTestContext();
  autoResponder.setAutoSelectFirst();
  autoResponder.setHandler('card', (_, payload) =>
    payload.choices?.items?.slice(0, 1).map(item => item.id)
  );
  const owner = core.getTurnPlayer();
  const opponent = owner.opponent;
  return { core, owner, opponent, autoResponder };
}

test('フレイヤは登場・相手ターン終了・被プレイヤーアタックでコスト上限が1・2・3になる', async () => {
  const { owner, opponent, core } = setup();
  const self = createUnit(owner, '1-3-118');
  owner.field.push(self);
  const other = createUnit(opponent, '1-0-009');
  opponent.field.push(other);
  const one = createUnit(owner, '1-0-002'),
    two = createUnit(owner, '1-0-004'),
    three = createUnit(owner, '1-0-036');
  owner.trash.push(one, two, three, createUnit(owner, '1-0-001'));
  await new Stack({ type: 'drive', core, source: owner, target: self }).resolve(core);
  expect(owner.field).toContain(one);
  await new Stack({ type: 'turnEnd', core, source: owner }).resolve(core);
  expect(owner.field).toHaveLength(2);
  await new Stack({ type: 'turnEnd', core, source: opponent }).resolve(core);
  expect(owner.field).toContain(two);
  await new Stack({ type: 'playerAttack', core, source: other, target: owner }).resolve(core);
  expect(owner.field).toContain(three);
  expect(owner.trash).toHaveLength(1);
}, 10000);
test('不死者の冥奏曲はコスト2以下の不死を捨札から出す', async () => {
  const { owner, core } = setup();
  const self = createUnit(owner, '2-3-012'),
    target = createUnit(owner, '1-0-028');
  owner.trash.push(createUnit(owner, '1-0-001'), target);
  owner.field.push(self);
  await new Stack({ type: 'drive', core, source: owner, target: self }).resolve(core);
  expect(owner.field).toContain(target);
  expect(target.hasKeyword('行動制限')).toBe(true);
});
test('伝染する豪気は進化だけがあると手札に回収してコストを下げる', async () => {
  const { owner, opponent, core } = setup();
  const self = createUnit(owner, '2-2-015'),
    other = createUnit(opponent, '1-0-009');
  owner.field.push(self);
  opponent.field.push(other);
  const evolve = new Evolve(owner, '1-0-025');
  const cost = evolve.currentCost;
  owner.trash.push(evolve);
  const stack = new Stack({ type: '_messageReceived', core, source: owner });
  Effect.break(stack, other, self);
  await stack.resolve(core);
  expect(owner.hand).toContain(evolve);
  expect(evolve.currentCost).toBe(cost - 1);
});
test('幻惑の大鎌は進化を除外し召喚成功時だけ3ライフを失う', async () => {
  const { owner, core } = setup();
  const self = new Evolve(owner, 'SP-047');
  owner.field.push(self);
  owner.trash.push(new Evolve(owner, 'SP-047'), createUnit(owner, '1-0-001'));
  const drive = () => new Stack({ type: 'drive', core, source: owner, target: self }).resolve(core);
  await drive();
  expect(owner.life.current).toBe(8);
  owner.trash.push(createUnit(owner, '1-0-036'), createUnit(owner, '1-0-028'));
  await drive();
  expect(owner.life.current).toBe(5);
  expect(owner.field).toHaveLength(3);
  expect(owner.trash).toHaveLength(2);
});
test('OI-RANはターン終了のクロックアップでレベル3になった時に両者を破壊する', async () => {
  const { core, owner, opponent } = setup();
  const self = createUnit(owner, 'PR-041'),
    other = createUnit(opponent, '1-0-009');
  owner.field.push(self);
  opponent.field.push(other);
  await new Stack({ type: 'turnEnd', core, source: owner }).resolve(core);
  expect(self.lv).toBe(2);
  await new Stack({ type: 'turnEnd', core, source: opponent }).resolve(core);
  expect(owner.trash).toContain(self);
  expect(opponent.trash).toContain(other);
});
