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

const { Joker } = await import('@/package/core/class/card/Joker');
const { jokerEffects } = await import('./jokers');

test('実装済みのJOKER本体は使用判定と発動への反応を区別する', () => {
  for (const [id, effects] of Object.entries(jokerEffects)) {
    if (!effects) continue;
    expect(typeof effects.canUseJoker, id).toBe('function');
    expect(effects.checkJoker, id).toBeUndefined();
  }
});
for (const before of [1, 4, 5])
  test('絶体絶命は相手の紫ゲージを増やす効果に反応する 増加前' + before, async () => {
    const { owner, core, opponent } = setup();
    owner.trigger.push(new Trigger(owner, '2-1-028'));
    const source = createUnit(opponent, '1-0-009');
    opponent.field.push(source);
    opponent.purple = before;
    const stack = new Stack({ type: '_messageReceived', source: opponent, core });
    await Effect.modifyPurple(stack, source, opponent, 2);
    await stack.resolve(core);
    expect(opponent.purple).toBe(Math.min(5, before + 2) - 2);
    expect(owner.trigger).toHaveLength(0);
  });
test('絶体絶命は増加先と効果の持ち主が違う場合や減少では発動せず、自ターンに1枚引く', async () => {
  const { owner, core, opponent } = setup();
  const card = new Trigger(owner, '2-1-028');
  owner.trigger.push(card);
  const own = createUnit(owner),
    other = createUnit(opponent);
  owner.field.push(own);
  opponent.field.push(other);
  const stack = new Stack({ type: '_messageReceived', source: owner, core });
  await Effect.modifyPurple(stack, own, opponent, 1);
  await Effect.modifyPurple(stack, other, owner, 1);
  await Effect.modifyPurple(stack, other, opponent, -1);
  await stack.resolve(core);
  expect(owner.trigger).toContain(card);
  const draw = createUnit(owner);
  owner.deck.push(draw);
  await new Stack({ type: 'turnStart', source: opponent, core }).resolve(core);
  expect(owner.hand).toHaveLength(0);
  await new Stack({ type: 'turnStart', source: owner, core }).resolve(core);
  expect(owner.hand).toContain(draw);
});
function setupJoker() {
  const context = setupIntercept('2-1-034', '2-3-102', '2-3-102', false);
  const { opponent, own, other, core } = context;
  other.active = false;
  own.active = false;
  const joker = new Joker(opponent, 'リトルウォンド');
  opponent.joker.card.push(joker);
  opponent.cp.current = joker.cost;
  const activate = () =>
    core.handleMessage({
      action: { type: 'game', handler: 'core' },
      payload: { type: 'JokerDrive', player: opponent.id, target: joker },
    });
  return { ...context, activate, joker };
}
for (const inHand of [false, true])
  test('相手のJOKER発動だけに反応しゲージ増加でリゼが再発動しない 手札加算' + inHand, async () => {
    const { core, own, other, owner, opponent, card, activate, joker } = setupJoker();
    core.room.rule.joker.inHand = inHand;
    const stack = new Stack({ type: '_messageReceived', source: opponent, core });
    Effect.modifyJokerGauge(stack, other, opponent, 100);
    await stack.resolve(core);
    expect(opponent.hand.includes(joker)).toBe(inHand);
    expect(owner.trigger).toContain(card);
    expect(owner.joker.gauge).toBe(0);
    expect(other.active).toBe(false);
    expect(own.active).toBe(false);
    expect(joker.isAvailable).toBe(true);
    await activate();
    expect(joker.isAvailable).toBe(false);
    expect(owner.trash).toContain(card);
    expect(owner.joker.gauge).toBe(30);
    expect(own.active).toBe(false);
    expect(own.hasKeyword('貫通')).toBe(false);
    expect(other.active).toBe(true);
    expect(other.hasKeyword('貫通')).toBe(true);
  });
test('自分のJOKERには反応せず、相手のJOKERでもCP不足なら使えない', async () => {
  const { owner, opponent, card, resolve, activate } = setupJoker();
  const ownJoker = new Joker(owner, 'リトルウォンド');
  await resolve('joker', owner, ownJoker);
  expect(owner.trigger).toContain(card);
  owner.cp.current = 0;
  opponent.joker.gauge = 100;
  await activate();
  expect(owner.trigger).toContain(card);
  expect(owner.joker.gauge).toBe(0);
});
test('相手がJOKERを使えない場合とインターセプトを辞退した場合はゲージを増やさない', async () => {
  const { owner, opponent, autoResponder, card, activate } = setupJoker();
  await expect(activate()).rejects.toThrow('Insufficient joker gauge');
  opponent.joker.gauge = 100;
  autoResponder.setHandler('intercept', () => []);
  await activate();
  expect(owner.joker.gauge).toBe(0);
  expect(owner.trigger).toContain(card);
});
test('アルカナシャイニング2枚は同じ発動へ順に反応し上限100で止まる', async () => {
  const { owner, opponent, activate } = setupJoker();
  owner.cp.current = 2;
  owner.joker.gauge = 50;
  owner.trigger.push(new Intercept(owner, '2-1-034'));
  opponent.joker.gauge = 100;
  await activate();
  expect(owner.joker.gauge).toBe(100);
  expect(owner.trigger).toHaveLength(0);
  expect(owner.trash).toHaveLength(2);
});
