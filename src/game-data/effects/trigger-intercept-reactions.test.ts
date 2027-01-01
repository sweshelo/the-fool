import { expect, test } from 'bun:test';
import { prepareInterceptTests, setupIntercept } from './testing/intercept';
const { createUnit, createTestContext } = await import('@/package/core/testing');
const { Stack } = await import('@/package/core/class/stack');
const { Intercept, Trigger, Evolve } = await import('@/package/core/class/card');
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

test('アンチ・インターセプトは相手のデッキ内の同名だけを全て消滅させる', async () => {
  const { core, owner, opponent } = setup();
  owner.trigger.push(new Trigger(owner, '1-4-037'));
  owner.deck.push(createUnit(owner, '1-0-009'));
  const card = new Intercept(opponent, '1-3-050');
  opponent.trash.push(card);
  opponent.deck.push(
    new Intercept(opponent, '1-3-050'),
    new Intercept(opponent, '1-3-048'),
    new Intercept(opponent, '1-3-050')
  );
  await new Stack({ type: 'intercept', core, source: opponent, target: card }).resolve(core);
  expect(opponent.delete).toHaveLength(2);
  expect(opponent.deck.map(c => c.catalogId)).toEqual(['1-3-048']);
  expect(owner.hand).toHaveLength(1);
  expect(opponent.trash).toContain(card);
});
test('インターセプト・コネクトは使用済みの実物が捨札にある場合だけ発動する', async () => {
  const { owner, card, resolve } = setupIntercept('1-3-048', '1-0-009', '1-0-007');
  const used = new Intercept(owner, '1-3-050');
  const other = new Intercept(owner, '1-3-050');
  owner.trigger.push(used);
  owner.trash.push(other);
  await resolve('intercept', owner, used);
  expect(owner.trigger).toContain(card);
  owner.trigger.pop();
  owner.trash.push(used);
  await resolve('intercept', owner, used);
  expect(owner.hand).toContain(used);
  expect(owner.trash).toContain(other);
  expect(owner.trash).toContain(card);
});
test('苦渋の選択は相手の手札から先に選ぶ', async () => {
  const { owner, opponent, own, autoResponder, resolve } = setupIntercept(
    '1-4-242',
    '1-0-009',
    '1-0-007'
  );
  const first = createUnit(opponent, '1-0-001'),
    second = createUnit(owner, '1-0-007');
  opponent.hand.push(first);
  owner.hand.push(second);
  const choices: string[] = [];
  autoResponder.setHandler('card', (_, payload) => {
    const item = payload.choices?.items?.[0];
    if (!item) return [];
    choices.push(item.id);
    return [item.id];
  });
  await resolve('drive', owner, own);
  expect(choices).toEqual([first.id, second.id]);
  expect(opponent.trash).toContain(first);
  expect(owner.trash).toContain(second);
});
test('トリガーリターンは手札が上限なら捨札に送る', async () => {
  const { core, owner, opponent } = setup();
  const self = createUnit(owner, '1-4-010');
  owner.field.push(self);
  const target = new Trigger(opponent, '1-4-036');
  opponent.trigger.push(target);
  opponent.hand.push(
    ...Array.from({ length: core.room.rule.player.max.hand }, () => createUnit(opponent, '1-0-007'))
  );
  await new Stack({ type: 'drive', core, source: owner, target: self }).resolve(core);
  expect(opponent.trash).toContain(target);
  expect(opponent.hand).toHaveLength(core.room.rule.player.max.hand);
});
test('レトログレスは発動時の進化だけをターン終了まで使用禁止にする', async () => {
  const { core, owner, opponent } = setup();
  opponent.trigger.push(new Trigger(opponent, '2-3-137'));
  const evolve = new Evolve(owner, '1-0-025');
  const unit = createUnit(owner, '1-0-009');
  owner.hand.push(evolve, unit);
  await new Stack({ type: 'turnStart', core, source: owner }).resolve(core);
  const later = new Evolve(owner, '1-0-025');
  owner.hand.push(later);
  expect(evolve.delta.some(d => d.effect.type === 'banned')).toBe(true);
  expect([unit, later].some(c => c.delta.some(d => d.effect.type === 'banned'))).toBe(false);
  await new Stack({ type: 'turnEnd', core, source: owner }).resolve(core);
  expect(evolve.delta.some(d => d.effect.type === 'banned')).toBe(false);
});
test('リグレットソウルは手札がない場合に破壊できない', async () => {
  const { owner, opponent, other, resolve, card, autoResponder } = setupIntercept(
    '2-1-143',
    '1-0-036',
    '1-0-007'
  );
  const used = new Intercept(opponent, '1-3-050');
  await resolve('intercept', opponent, used);
  expect(owner.trigger).toContain(card);
  owner.hand.push(createUnit(owner, '1-0-009'));
  autoResponder.setHandler('card', (_, payload) =>
    payload.choices?.items?.slice(0, 1).map(item => item.id)
  );
  await resolve('intercept', opponent, used);
  expect(opponent.trash).toContain(other);
  expect(owner.hand).toHaveLength(0);
});
