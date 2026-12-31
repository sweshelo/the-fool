import { expect, test } from 'bun:test';
import { prepareInterceptTests, setupIntercept } from './testing/intercept';
const { createUnit, createTestContext } = await import('@/package/core/testing');
const { Effect } = await import('@/game-data/effects');
const { Stack } = await import('@/package/core/class/stack');
const { Trigger } = await import('@/package/core/class/card');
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

test('輪廻転生は破壊した2体分を解決時点の捨札から回収する', async () => {
  const { owner, own, resolve } = setupIntercept('1-2-092', '1-0-036', '1-0-009');
  const ally = createUnit(owner, '1-0-007');
  owner.field.push(ally);
  owner.trash.push(...Array.from({ length: 3 }, () => createUnit(owner, '1-0-001')));
  await resolve('turnStart', owner);
  expect(owner.hand.map(c => c.catalogId)).toEqual(['1-0-001', '1-0-001']);
  expect(owner.trash).toContain(own);
  expect(owner.trash).toContain(ally);
  expect(owner.field).toHaveLength(0);
});
test('輪廻転生は手札上限で回収を止める', async () => {
  const { owner, core, resolve } = setupIntercept('1-2-092', '1-0-036', '1-0-009');
  owner.field.push(createUnit(owner, '1-0-007'));
  owner.trash.push(createUnit(owner, '1-0-001'), createUnit(owner, '1-0-009'));
  const max = core.room.rule.player.max.hand;
  owner.hand.push(...Array.from({ length: max - 1 }, () => createUnit(owner, '1-0-009')));
  await resolve('turnStart', owner);
  expect(owner.hand).toHaveLength(max);
  expect(owner.field).toHaveLength(0);
});
test('底なしの流砂は同名の手札・捨札・デッキだけを消滅させる', async () => {
  const { owner, opponent, core } = setup();
  owner.trigger.push(new Trigger(owner, '2-1-128'));
  const self = createUnit(owner, '1-0-007'),
    other = createUnit(opponent, '1-0-009');
  owner.field.push(self);
  opponent.field.push(other);
  for (const zone of [opponent.hand, opponent.trash, opponent.deck, opponent.trigger])
    zone.push(createUnit(opponent, '1-0-009'));
  opponent.hand.push(createUnit(opponent, '1-0-007'));
  const stack = new Stack({ type: '_messageReceived', source: owner, core });
  Effect.break(stack, self, other);
  await stack.resolve(core);
  expect(opponent.delete).toHaveLength(3);
  expect(opponent.trigger).toHaveLength(1);
  expect(opponent.hand[0]?.catalogId).toBe('1-0-007');
  expect(opponent.trash).toContain(other);
});
test('死神の帳簿は捨札の青5枚で相手を破壊し、他の色もデッキに戻す', async () => {
  const { owner, opponent, other, own, resolve } = setupIntercept('2-0-142', '1-0-036', '1-0-007');
  owner.trash.push(
    ...Array.from({ length: 4 }, () => createUnit(owner, '1-0-036')),
    createUnit(owner, '1-0-001')
  );
  await resolve('drive', owner, own);
  expect(opponent.field).toContain(other);
  owner.trash.push(createUnit(owner, '1-0-036'));
  await resolve('drive', owner, own);
  expect(opponent.trash).toContain(other);
  expect(owner.deck).toHaveLength(6);
});
test('滝修行は残りデッキがコストを下回る場合も実際に捨てたカードから回収できる', async () => {
  const { owner, own, resolve } = setupIntercept('2-1-045', '1-0-036', '1-0-007');
  const card = createUnit(owner, '1-0-001');
  owner.deck.push(card);
  await resolve('drive', owner, own);
  expect(owner.deck).toHaveLength(0);
  expect(owner.hand).toContain(card);
});
test('生命のバトンは青10枚で重複せず9枚になると解除される', async () => {
  const { owner, core } = setup();
  const self = createUnit(owner, 'PR-136');
  owner.field.push(self);
  const bp = self.currentBP;
  owner.trash.push(...Array.from({ length: 10 }, () => createUnit(owner, '1-0-036')));
  const update = () => new Stack({ type: '_messageReceived', source: owner, core }).resolve(core);
  await update();
  await update();
  expect(self.currentBP).toBe(bp + 3000);
  owner.trash.pop();
  await update();
  expect(self.currentBP).toBe(bp);
});
