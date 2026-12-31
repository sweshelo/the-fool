import { expect, test } from 'bun:test';
import { prepareInterceptTests, setupIntercept } from './testing/intercept';
const { createUnit, createTestContext } = await import('@/package/core/testing');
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

test('兵糧攻めは相手が選んだ2枚を捨ててから相手が1枚引く', async () => {
  const { owner, opponent, own, resolve, autoResponder } = setupIntercept(
    '1-4-329',
    '1-0-036',
    '1-0-001'
  );
  const keep = createUnit(opponent, '1-0-009');
  const draw = createUnit(opponent, '1-1-002');
  opponent.hand.push(keep, createUnit(opponent, '1-0-001'), createUnit(opponent, '1-0-007'));
  opponent.deck.push(draw);
  autoResponder.setHandler('card', (_, payload) =>
    payload.choices?.items?.slice(1).map(item => item.id)
  );
  await resolve('drive', owner, own);
  expect(opponent.trash).toHaveLength(2);
  expect(opponent.hand.map(card => card.id)).toEqual([keep.id, draw.id]);
  expect(owner.hand).toHaveLength(0);
});
test('スプラッシュフォールは手札2枚では発動せず、3枚捨てた時だけ4枚引く', async () => {
  const { owner, own, card, resolve, autoResponder } = setupIntercept(
    '2-0-356',
    '1-0-036',
    '1-0-001'
  );
  owner.hand.push(createUnit(owner, '1-0-001'), createUnit(owner, '1-0-007'));
  await resolve('drive', owner, own);
  expect(owner.trigger).toContain(card);
  owner.hand.push(createUnit(owner, '1-0-009'));
  owner.deck.push(...Array.from({ length: 4 }, () => createUnit(owner, '1-0-009')));
  autoResponder.setHandler('card', (_, payload) => payload.choices?.items?.map(item => item.id));
  await resolve('drive', owner, own);
  expect(owner.hand).toHaveLength(4);
  expect(owner.trash).toHaveLength(4);
});
test('イグニッションバーストは全手札を捨てた枚数でダメージを計算する', async () => {
  const { owner, own, other, resolve } = setupIntercept('PR-112', '1-0-009', '1-0-007');
  owner.hand.push(createUnit(owner, '1-0-001'), createUnit(owner, '1-0-007'));
  await resolve('attack', owner, own);
  expect(owner.hand).toHaveLength(0);
  expect(other.currentBP).toBe(5000);
});
test('アストロボールはブロック側の手札を消費して両者を戻す', async () => {
  const { core, owner, opponent } = setup();
  const own = createUnit(owner, '1-0-009'),
    other = createUnit(opponent, '1-0-007');
  owner.field.push(own);
  opponent.field.push(other);
  opponent.trigger.push(new Trigger(opponent, '2-2-033'));
  opponent.hand.push(createUnit(opponent, '1-0-001'));
  await new Stack({ type: 'battle', core, source: own, target: other }).resolve(core);
  expect(owner.hand).toContain(own);
  expect(opponent.hand).toContain(other);
  expect(opponent.hand).toHaveLength(1);
});
test('ロストテクノロジーで各自の手札枚数を維持する', async () => {
  const { core, owner, opponent } = setup();
  owner.trigger.push(new Trigger(owner, '2-3-232'));
  owner.hand.push(createUnit(owner, '1-0-001'));
  opponent.hand.push(createUnit(opponent, '1-0-001'), createUnit(opponent, '1-0-007'));
  opponent.deck.push(createUnit(opponent, '1-0-009'));
  await new Stack({ type: 'turnStart', source: owner, core }).resolve(core);
  expect(owner.hand).toHaveLength(1);
  expect(opponent.hand).toHaveLength(2);
  expect(opponent.deck).toHaveLength(1);
  expect(owner.trigger).toHaveLength(0);
});
test('道化師メイは空の手札では引かず、自ターン開始時に1枚交換する', async () => {
  const { core, owner } = setup();
  const self = createUnit(owner, 'PR-118');
  const draw = createUnit(owner, '1-0-001');
  owner.field.push(self);
  owner.deck.push(draw);
  await new Stack({ type: 'drive', source: owner, target: self, core }).resolve(core);
  expect(owner.hand).toHaveLength(0);
  owner.hand.push(createUnit(owner, '1-0-007'));
  await new Stack({ type: 'turnStart', source: owner, core }).resolve(core);
  expect(owner.hand).toContain(draw);
  expect(owner.trash).toHaveLength(1);
});
