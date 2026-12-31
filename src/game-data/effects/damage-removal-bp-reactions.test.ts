import { expect, test } from 'bun:test';
import { prepareInterceptTests, setupIntercept } from './testing/intercept';
const { createUnit, createTestContext } = await import('@/package/core/testing');
const { Effect } = await import('@/game-data/effects');
const { Stack } = await import('@/package/core/class/stack');
const { Intercept } = await import('@/package/core/class/card');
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

test('メテオクラッシュは戦闘・自傷・無効化されたダメージを除外し相手の効果に反応する', async () => {
  const { owner, own, other, opponent, card, core } = setupIntercept(
    'PR-181',
    '1-0-009',
    '1-0-007'
  );
  const root = () => new Stack({ type: '_messageReceived', core, source: owner });
  const first = root();
  Effect.damage(first, other, own, 1000, 'battle');
  Effect.damage(first, own, own, 1000);
  await first.resolve(core);
  expect(owner.trigger).toContain(card);
  const shielded = createUnit(owner, '1-0-009');
  owner.field.push(shielded);
  const second = root();
  Effect.keyword(second, shielded, shielded, '秩序の盾');
  Effect.damage(second, other, shielded, 1000);
  await second.resolve(core);
  expect(owner.trigger).toContain(card);
  const last = root();
  Effect.damage(last, other, own, 1000);
  await last.resolve(core);
  expect(opponent.trash).toContain(other);
  expect(owner.trash).toContain(card);
});
test('虚空への回帰は相手の消滅で2枚引き、自分の消滅には反応しない', async () => {
  const { owner, own, other, core, card } = setupIntercept('1-3-047', '1-0-009', '1-0-007');
  const ally = createUnit(owner, '1-0-001');
  owner.field.push(ally);
  owner.deck.push(createUnit(owner, '1-0-009'), createUnit(owner, '1-0-007'));
  const stack = new Stack({ type: '_messageReceived', core, source: owner });
  Effect.delete(stack, own, ally);
  await stack.resolve(core);
  expect(owner.trigger).toContain(card);
  const next = new Stack({ type: '_messageReceived', core, source: owner });
  Effect.delete(next, other, own);
  await next.resolve(core);
  expect(owner.hand).toHaveLength(2);
  expect(owner.delete).toContain(own);
});
test('虚空への回帰は自ターン開始時にインターセプトだけを引く', async () => {
  const { owner, opponent, resolve } = setupIntercept('1-3-047', '1-0-009', '1-0-007');
  const item = new Intercept(owner, '1-3-050');
  owner.deck.push(createUnit(owner, '1-0-009'), item);
  await resolve('turnStart', opponent);
  expect(owner.hand).toHaveLength(0);
  await resolve('turnStart', owner);
  expect(owner.hand).toContain(item);
});
for (const destination of ['delete', 'hand', 'deck', 'trigger']) {
  test('ホーリーカウンターは消滅と手札への移動だけに反応する ' + destination, async () => {
    const { owner, own, other, opponent, core, card } = setupIntercept(
      '1-3-054',
      '1-0-009',
      '1-0-007'
    );
    const stack = new Stack({ type: '_messageReceived', core, source: owner });
    switch (destination) {
      case 'delete':
        Effect.delete(stack, other, own);
        break;
      case 'hand':
      case 'deck':
      case 'trigger':
        Effect.bounce(stack, other, own, destination);
        break;
    }
    await stack.resolve(core);
    const used = destination === 'delete' || destination === 'hand';
    expect(opponent.trash.includes(other)).toBe(used);
    expect(owner.trigger.includes(card)).toBe(!used);
  });
}
test('紅塵のタナトスの登場、別の自ユニット破壊、自身破壊の3契機を分ける', async () => {
  const { owner, opponent, core } = setup();
  const self = createUnit(owner, 'PR-131'),
    ally = createUnit(owner, '1-0-001'),
    other = createUnit(opponent, '1-0-007');
  owner.field.push(self, ally);
  opponent.field.push(other);
  await new Stack({ type: 'drive', source: owner, target: self, core }).resolve(core);
  expect(other.currentBP).toBe(6000);
  const stack = new Stack({ type: '_messageReceived', source: owner, core });
  Effect.break(stack, other, ally);
  await stack.resolve(core);
  expect(other.currentBP).toBe(3000);
  const next = new Stack({ type: '_messageReceived', core, source: owner });
  const baseOnly = createUnit(opponent, '1-0-007');
  opponent.field.unshift(baseOnly);
  Effect.modifyBP(next, other, baseOnly, -1000, { isBaseBP: true });
  Effect.break(next, other, self);
  await next.resolve(core);
  expect(opponent.trash).toContain(other);
  expect(baseOnly.currentBP).toBe(6000);
});
test('ラストディゾナンスは基本BPだけの変化と相殺を除き、登場と破壊で計5回使える', async () => {
  const { core, owner, own, opponent, other, card, resolve } = setupIntercept(
    '2-3-238',
    '1-0-036',
    '1-0-007'
  );
  const root = () => new Stack({ type: '_messageReceived', core, source: owner });
  const stack = root();
  Effect.modifyBP(stack, other, other, 1000, { isBaseBP: true });
  await resolve('drive', owner, own);
  expect(card.remain).toBe(5);
  Effect.modifyBP(stack, other, other, 1000, { event: 'turnEnd', count: 1 });
  Effect.damage(stack, own, other, 1000);
  await stack.resolve(core);
  await resolve('drive', owner, own);
  expect(card.remain).toBe(5);
  for (let use = 1; use <= 5; use++) {
    const target = createUnit(opponent, '1-0-009');
    opponent.field.push(target);
    const next = root();
    Effect.modifyBP(next, other, target, 1000, { event: 'turnEnd', count: 1 });
    owner.cp.current = card.catalog.cost;
    if (use % 2 === 1) {
      await resolve('drive', owner, own);
    } else {
      const ally = createUnit(owner, '1-0-001');
      owner.field.push(ally);
      Effect.break(next, other, ally);
      await next.resolve(core);
    }
    expect(opponent.trash).toContain(target);
    if (use < 5) expect(card.remain).toBe(5 - use);
  }
  expect(owner.trash).toContain(card);
  expect(owner.trigger).not.toContain(card);
  expect(opponent.field).toContain(other);
});
