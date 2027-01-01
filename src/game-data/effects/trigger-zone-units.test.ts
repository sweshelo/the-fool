import { expect, test } from 'bun:test';
import { prepareInterceptTests } from './testing/intercept';
const { createUnit, createTestContext } = await import('@/package/core/testing');
const { Effect } = await import('@/game-data/effects');
const { Stack } = await import('@/package/core/class/stack');
const { Intercept, Trigger } = await import('@/package/core/class/card');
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

for (const life of [6, 5]) {
  const broken = life === 5;
  test('因果煌炎は破壊に成功した場合だけトリガーゾーンを破壊する ライフ' + life, async () => {
    const { owner, opponent, core } = setup();
    owner.life.current = life;
    const self = createUnit(owner, '2-3-003');
    owner.field.push(self);
    const target = createUnit(opponent, '1-0-001');
    opponent.field.push(target);
    opponent.trigger.push(new Trigger(opponent, '1-4-036'));
    await new Stack({ type: 'drive', core, source: owner, target: self }).resolve(core);
    expect(opponent.trash.includes(target)).toBe(broken);
    expect(opponent.trigger).toHaveLength(broken ? 0 : 1);
  });
}
test('上忍法・修羅壊炎は相手のトリガーゾーンが空なら場に残り、全破壊後に戻る', async () => {
  const { owner, opponent, core } = setup();
  const self = createUnit(owner, 'SP-036');
  owner.field.push(self);
  const hit = () =>
    new Stack({ type: 'playerAttack', core, source: self, target: opponent }).resolve(core);
  await hit();
  expect(owner.field).toContain(self);
  opponent.trigger.push(new Trigger(opponent, '1-4-036'), new Intercept(opponent, '1-3-050'));
  await hit();
  expect(opponent.trash).toHaveLength(2);
  expect(owner.hand).toContain(self);
});
test('キリングスネークはアタック時点で相手のトリガーゾーンを再確認する', async () => {
  const { owner, opponent, core } = setup();
  const self = createUnit(owner, '1-3-001');
  owner.field.push(self);
  await new Stack({ type: 'drive', core, source: owner, target: self }).resolve(core);
  expect(self.hasKeyword('貫通')).toBe(true);
  opponent.trigger.push(new Trigger(opponent, '1-4-036'));
  const attack = () =>
    new Stack({ type: 'attack', core, source: owner, target: self }).resolve(core);
  await attack();
  expect(self.currentBP).toBe(3000);
  opponent.trigger.pop();
  await attack();
  expect(self.currentBP).toBe(7000);
});
test('常夜の始まりは双方から1枚ずつ破壊し、ブロック側でも相手のBPを参照する', async () => {
  const { owner, opponent, core } = setup();
  const self = createUnit(owner, '2-0-101'),
    other = createUnit(opponent, '1-0-009');
  owner.field.push(self);
  opponent.field.push(other);
  for (const player of core.players)
    player.trigger.push(new Trigger(player, '1-4-036'), new Trigger(player, '1-4-036'));
  await new Stack({ type: 'drive', core, source: owner, target: self }).resolve(core);
  expect(core.players.map(p => p.trigger.length)).toEqual([1, 1]);
  await new Stack({ type: 'battle', core, source: other, target: self }).resolve(core);
  expect(other.currentBP).toBe(5000);
});
test('再戦の誓いは効果破壊時のみ捨札の代わりに手札へ戻す', async () => {
  const { owner, opponent, core } = setup();
  const other = createUnit(opponent, '1-0-009');
  opponent.field.push(other);
  const causes: ('effect' | 'battle')[] = ['effect', 'battle'];
  for (const cause of causes) {
    const self = createUnit(owner, 'SP-038');
    owner.field.push(self);
    const stack = new Stack({ type: '_messageReceived', source: owner, core });
    Effect.break(stack, other, self, cause);
    await stack.resolve(core);
    expect(cause === 'effect' ? owner.hand : owner.trash).toContain(self);
  }
});
