import { expect, test } from 'bun:test';
import { prepareInterceptTests, setupIntercept } from './testing/intercept';
const { createUnit } = await import('@/package/core/testing');
const { Effect } = await import('@/game-data/effects');
const { Stack } = await import('@/package/core/class/stack');
prepareInterceptTests();

test('闇夜の襲撃者は紫3でドローし、同じターンの再攻撃はブロックされる', async () => {
  const { core, owner, opponent, own, other, autoResponder } = setupIntercept(
    '2-0-230',
    '2-0-031',
    '1-0-007'
  );
  owner.purple = 3;
  const drawn = createUnit(owner);
  owner.deck.push(drawn);
  autoResponder.setAutoBlockFirst();
  await core.attack(own);
  expect(owner.hand).toContain(drawn);
  expect(owner.purple).toBe(3);
  expect(opponent.life.current).toBe(7);
  expect(own.hasKeyword('次元干渉')).toBe(false);
  const stack = new Stack({ type: '_messageReceived', source: owner, core });
  Effect.activate(stack, own, own, true);
  await core.attack(own);
  expect(opponent.life.current).toBe(7);
  expect(owner.trash).toContain(own);
  expect(other.lv).toBe(2);
});
test('紫2と紫以外の攻撃では闇夜の襲撃者が発動しない', async () => {
  const { owner, own, resolve, card } = setupIntercept('2-0-230', '2-0-031', '1-0-007');
  owner.purple = 2;
  await resolve('attack', owner, own);
  expect(owner.trigger).toContain(card);
  const ally = createUnit(owner, '1-0-009');
  owner.field.push(ally);
  owner.purple = 3;
  await resolve('attack', owner, ally);
  expect(owner.trigger).toContain(card);
  expect(ally.hasKeyword('次元干渉')).toBe(false);
});
test('エラーランは別の自ユニットを手札に戻し、その攻撃だけブロックされない', async () => {
  const { core, owner, opponent, own, other, autoResponder } = setupIntercept(
    '1-2-083',
    '1-1-075',
    '1-0-007'
  );
  const ally = createUnit(owner);
  owner.field.push(ally);
  autoResponder.setHandler('unit', () => [ally.id]);
  autoResponder.setAutoBlockFirst();
  await core.attack(own);
  expect(owner.hand).toContain(ally);
  expect(opponent.life.current).toBe(7);
  expect(own.hasKeyword('次元干渉')).toBe(false);
  expect(await core.block(own)).toBe(other);
});
test('エラーランでアタッカー自身を戻した場合は攻撃が中断し、効果が残らない', async () => {
  const { core, owner, opponent, own } = setupIntercept('1-2-083', '1-1-075', '1-0-007');
  await core.attack(own);
  expect(owner.hand).toContain(own);
  expect(opponent.life.current).toBe(8);
  expect(own.hasKeyword('次元干渉')).toBe(false);
});
test('手札上限で捨札に送られた場合はエラーランの後続効果を得ない', async () => {
  const { core, owner, own, resolve, autoResponder } = setupIntercept(
    '1-2-083',
    '1-1-075',
    '1-0-007'
  );
  const ally = createUnit(owner);
  owner.field.push(ally);
  autoResponder.setHandler('unit', () => [ally.id]);
  owner.hand.push(
    ...Array.from({ length: core.room.rule.player.max.hand }, () => createUnit(owner))
  );
  await resolve('attack', owner, own);
  expect(owner.trash).toContain(ally);
  expect(own.hasKeyword('次元干渉')).toBe(false);
});
