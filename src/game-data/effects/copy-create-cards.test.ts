import { expect, test } from 'bun:test';
import { prepareInterceptTests, setupIntercept } from './testing/intercept';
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

test('精神操作は相手のレベル2以上を現在BPで複製してから元を破壊する', async () => {
  const { core, owner, opponent, own, other, resolve, card } = setupIntercept(
    'PR-212',
    '1-0-036',
    '1-0-007'
  );
  await resolve('drive', owner, own);
  expect(owner.trigger).toContain(card);
  other.lv = 2;
  const stack = new Stack({ type: '_messageReceived', core, source: owner });
  Effect.damage(stack, own, other, 1000);
  const bp = other.currentBP;
  await resolve('drive', owner, own);
  const copy = owner.field.find(unit => unit.isCopy);
  expect(copy?.owner === owner).toBe(true);
  expect(copy?.catalogId).toBe(other.catalogId);
  expect(copy?.lv).toBe(2);
  expect(copy?.currentBP).toBe(bp);
  expect(opponent.trash).toContain(other);
});
test('大盗賊の極意は破壊した相手ユニットを複製する', async () => {
  const { owner, opponent, own, other, resolve } = setupIntercept('2-3-151', '1-1-080', '1-0-001');
  await resolve('playerAttack', own, opponent);
  expect(opponent.trash).toContain(other);
  expect(owner.field.some(unit => unit.isCopy && unit.catalogId === other.catalogId)).toBe(true);
});
for (const level of [1, 2])
  test('ダミーギャラリーの手札作成と場への複製は別個体 Lv.' + level, async () => {
    const { owner, own, card, resolve, autoResponder } = setupIntercept(
      '2-3-150',
      '1-1-075',
      '1-0-009'
    );
    card.lv = level;
    autoResponder.setHandler('unit', () => [own.id]);
    await resolve('drive', owner, own);
    const made = owner.hand[0];
    expect(made?.catalogId).toBe(own.catalogId);
    expect(made?.id).not.toBe(own.id);
    expect(owner.field).toHaveLength(level);
    if (level === 2) {
      expect(owner.field[1]?.id).not.toBe(made?.id);
      expect(owner.field[1]?.catalogId).toBe(own.catalogId);
    }
  });
test('生命船は手札が上限なら元の捨札も消滅させない', async () => {
  const { core, owner, opponent, own, card, resolve, autoResponder } = setupIntercept(
    'PR-223',
    '1-0-036',
    '1-0-007'
  );
  const original = new Intercept(opponent, '1-3-050');
  opponent.trash.push(original);
  owner.hand.push(
    ...Array.from({ length: core.room.rule.player.max.hand }, () => createUnit(owner, '1-0-009'))
  );
  await resolve('drive', owner, own);
  expect(owner.trigger).toContain(card);
  expect(opponent.trash).toContain(original);
  owner.hand.pop();
  autoResponder.setHandler('card', (_, payload) =>
    payload.choices?.items?.slice(0, 1).map(item => item.id)
  );
  await resolve('drive', owner, own);
  expect(opponent.delete).toContain(original);
  const copy = owner.hand.find(c => c.catalogId === original.catalogId);
  expect(copy?.owner === owner).toBe(true);
  expect(copy?.id).not.toBe(original.id);
});
test('お前のものは俺のものは発動で空いた枠に作成し、相手の元カードを破壊する', async () => {
  const { core, owner, opponent } = setup();
  const winner = createUnit(owner, '1-0-009'),
    loser = createUnit(opponent, '1-0-007');
  owner.field.push(winner);
  opponent.field.push(loser);
  owner.trigger.push(new Trigger(owner, '2-3-140'));
  for (let i = 0; i < 3; i++) owner.trigger.push(new Trigger(owner, '1-4-036'));
  const original = new Intercept(opponent, '1-3-050');
  opponent.trigger.push(original);
  await new Stack({ type: 'win', source: loser, target: winner, core }).resolve(core);
  expect(opponent.trash).toContain(original);
  expect(owner.trigger).toHaveLength(4);
  expect(owner.trigger.some(c => c.catalogId === original.catalogId && c.owner === owner)).toBe(
    true
  );
});
for (const battle of [true, false])
  test('リペアプラントは戦闘破壊なら作成、効果破壊ならデッキから引く ' + battle, async () => {
    const { owner, own, other, core } = setupIntercept('2-3-149', '1-0-009', '1-0-007');
    owner.field.push(createUnit(owner, '1-1-075'));
    owner.deck.push(createUnit(owner, '1-0-009'), createUnit(owner, '1-0-009'));
    const stack = new Stack({ type: '_messageReceived', source: owner, core });
    Effect.break(stack, other, own, battle ? 'battle' : 'effect');
    await stack.resolve(core);
    expect(owner.hand).toHaveLength(2);
    expect(owner.deck).toHaveLength(battle ? 2 : 0);
    expect(owner.trash).toContain(own);
  });
