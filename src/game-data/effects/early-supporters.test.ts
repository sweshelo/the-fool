import { expect, test } from 'bun:test';
import { prepareInterceptTests } from './testing/intercept';
const { createUnit, createTestContext } = await import('@/package/core/testing');
const { Effect } = await import('@/game-data/effects');
const { Stack } = await import('@/package/core/class/stack');
prepareInterceptTests();

function setup() {
  const { core, autoResponder } = createTestContext();
  autoResponder.setAutoSelectFirst();
  const owner = core.getTurnPlayer();
  const opponent = owner.opponent;
  const resolve = (
    type: InstanceType<typeof Stack>['type'],
    source: InstanceType<typeof Stack>['source'],
    target?: InstanceType<typeof Stack>['target']
  ) => new Stack({ type, source, target, core }).resolve(core);
  return { core, owner, opponent, autoResponder, resolve };
}

for (const [id, allyId] of new Map([
  ['1-1-021', '1-0-045'],
  ['1-1-042', '1-0-009'],
  ['1-1-078', '1-0-014'],
])) {
  test(id + ' は同色の味方だけを強化し、重複せず、離脱で解除', async () => {
    const { owner, opponent, core, resolve } = setup();
    const ally = createUnit(owner, allyId),
      other = createUnit(owner, '1-0-030'),
      enemy = createUnit(opponent, allyId),
      self = createUnit(owner, id);
    owner.field.push(ally, other);
    opponent.field.push(enemy);
    await core.drive(owner, self);
    await resolve('turnEnd', owner);
    expect(self.currentBP).toBe(self.bp + 1000);
    expect(ally.currentBP).toBe(ally.bp + 1000);
    expect(other.currentBP).toBe(other.bp);
    expect(enemy.currentBP).toBe(enemy.bp);
    const stack = new Stack({ type: '_messageReceived', source: owner, core });
    Effect.break(stack, enemy, self);
    await stack.resolve(core);
    expect(ally.currentBP).toBe(ally.bp);
  });
}
for (const { id, allyId, base, bonus } of [
  { id: '1-1-046', allyId: '1-0-008', base: 0, bonus: 2000 },
  { id: '1-1-051', allyId: '1-0-034', base: 0, bonus: 2000 },
  { id: '1-1-056', allyId: '1-0-002', base: 2000, bonus: 2000 },
  { id: '1-1-085', allyId: '1-0-014', base: 1000, bonus: 1000 },
]) {
  test(id + ' は対象種族が増減すると自身のBPが変わる', async () => {
    const { owner, opponent, core } = setup();
    const self = createUnit(owner, id),
      ally = createUnit(owner, allyId);
    opponent.field.push(createUnit(opponent, allyId));
    await core.drive(owner, self);
    expect(self.currentBP).toBe(self.bp + base);
    await core.drive(owner, ally);
    expect(self.currentBP).toBe(self.bp + base + bonus);
    if (id === '1-1-046') {
      await core.drive(owner, createUnit(owner, '1-0-023'));
      expect(self.currentBP).toBe(self.bp + 4000);
    }
    const stack = new Stack({ type: '_messageReceived', source: owner, core });
    Effect.bounce(stack, self, ally);
    await stack.resolve(core);
    expect(self.currentBP).toBe(self.bp + base + (id === '1-1-046' ? 2000 : 0));
  });
}
test('ドラグーン・レイアは相手手札2枚と3枚の間で強化を切り替える', async () => {
  const { core, owner, opponent, resolve } = setup();
  opponent.hand.push(createUnit(opponent), createUnit(opponent));
  const self = createUnit(owner, '1-1-082');
  await core.drive(owner, self);
  expect(self.hasKeyword('行動制限')).toBe(false);
  expect(self.currentBP).toBe(self.bp + 5000);
  opponent.hand.push(createUnit(opponent));
  await resolve('turnEnd', owner);
  expect(self.currentBP).toBe(self.bp);
  opponent.hand.pop();
  await resolve('turnStart', opponent);
  expect(self.currentBP).toBe(self.bp + 5000);
});
test('アレキサンダーはバウンスとBP未満のダメージを防ぎ、同値で破壊される', async () => {
  const { core, owner, opponent } = setup();
  const self = createUnit(owner, '1-1-057'),
    enemy = createUnit(opponent);
  await core.drive(owner, self);
  const stack = new Stack({ type: '_messageReceived', source: opponent, core });
  Effect.bounce(stack, enemy, self);
  Effect.damage(stack, enemy, self, self.bp - 1);
  expect(self.leaving).toBeUndefined();
  expect(self.currentBP).toBe(self.bp);
  Effect.damage(stack, enemy, self, self.bp);
  await stack.resolve(core);
  expect(owner.trash).toContain(self);
});
