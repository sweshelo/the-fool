import { expect, test } from 'bun:test';
import { prepareInterceptTests, setupIntercept } from './testing/intercept';
const { createUnit, createTestContext } = await import('@/package/core/testing');
const { Effect } = await import('@/game-data/effects');
const { Stack } = await import('@/package/core/class/stack');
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

test('獣王の威光は全体に付与し、防御禁止と行動済を除いた候補だけを提示する', async () => {
  const { core, owner, own, other, opponent, resolve, endTurn, autoResponder } = setupIntercept(
    '1-4-268',
    '1-3-030',
    '1-0-009'
  );
  const banned = createUnit(opponent),
    spent = createUnit(opponent),
    second = createUnit(opponent);
  opponent.field.push(banned, spent, second);
  spent.active = false;
  const stack = new Stack({ type: '_messageReceived', core, source: owner });
  Effect.keyword(stack, own, banned, '防御禁止');
  await resolve('attack', owner, own);
  expect(opponent.field.every(unit => unit.hasKeyword('強制防御'))).toBe(true);
  let candidates: string[] = [];
  let cancelable: boolean | undefined;
  autoResponder.setHandler('block', (_, payload) => {
    candidates = payload.choices?.items?.map(item => item.id) ?? [];
    cancelable = payload.choices?.isCancelable;
    return [second.id];
  });
  expect(await core.block(own)).toBe(second);
  expect(candidates).toEqual([other.id, second.id]);
  expect(cancelable).toBe(false);
  await endTurn();
  expect(opponent.field.some(unit => unit.hasKeyword('強制防御'))).toBe(false);
});
test('洗練された演武は相手全員を回復し、指定した1体だけを強制防御にする', async () => {
  const { core, owner, own, opponent, other, autoResponder, resolve, endTurn } = setupIntercept(
    'PR-174',
    '1-3-030',
    '1-0-009'
  );
  const chosen = createUnit(opponent);
  opponent.field.push(chosen);
  other.active = false;
  chosen.active = false;
  autoResponder.setHandler('unit', () => [chosen.id]);
  autoResponder.setAutoBlockFirst();
  await resolve('attack', owner, own);
  expect(other.active && chosen.active).toBe(true);
  expect(await core.block(own)).toBe(chosen);
  await endTurn();
  expect(chosen.hasKeyword('強制防御')).toBe(true);
  expect(other.hasKeyword('強制防御')).toBe(false);
});
test('狂気の決闘場は両者から1体ずつ選べる場合に限って発動する', async () => {
  const { core, owner, own, opponent, other, card, resolve } = setupIntercept(
    '1-4-130',
    '1-3-030',
    '1-0-009'
  );
  const stack = new Stack({ type: '_messageReceived', core, source: owner });
  Effect.keyword(stack, other, other, '加護');
  await resolve('attack', owner, own);
  expect(owner.trigger).toContain(card);
  const target = createUnit(opponent);
  opponent.field.push(target);
  await resolve('attack', owner, own);
  expect(own.hasKeyword('強制防御')).toBe(true);
  expect(target.hasKeyword('強制防御')).toBe(true);
  expect(other.hasKeyword('強制防御')).toBe(false);
});
test('獅子王は王の治癒力と援軍を得て、攻撃時にターン限定の強制防御を付ける', async () => {
  const { core, owner, opponent } = setup();
  const self = createUnit(owner, '1-3-035'),
    other = createUnit(opponent, '1-0-009'),
    beast = createUnit(owner);
  owner.field.push(self);
  opponent.field.push(other);
  owner.deck.push(createUnit(owner, '1-0-009'), beast);
  await new Stack({ type: 'drive', source: owner, target: self, core }).resolve(core);
  expect(self.hasKeyword('王の治癒力')).toBe(true);
  expect(owner.hand).toContain(beast);
  await new Stack({ type: 'attack', source: owner, target: self, core }).resolve(core);
  expect(other.hasKeyword('強制防御')).toBe(true);
  await new Stack({ type: 'turnEnd', source: owner, core }).resolve(core);
  expect(other.hasKeyword('強制防御')).toBe(false);
});
test('ポイズンビルダーは登場と攻撃のそれぞれでユニット数を比較する', async () => {
  const { core, owner, opponent } = setup();
  const self = createUnit(owner, '1-3-031'),
    other = createUnit(opponent, '1-0-009');
  owner.field.push(self);
  opponent.field.push(other, createUnit(opponent));
  await new Stack({ type: 'drive', source: owner, target: self, core }).resolve(core);
  expect(self.hasKeyword('不屈') && self.hasKeyword('貫通')).toBe(true);
  opponent.field.pop();
  const attack = () =>
    new Stack({ type: 'attack', source: owner, target: self, core }).resolve(core);
  await attack();
  expect(other.hasKeyword('強制防御')).toBe(false);
  opponent.field.push(createUnit(opponent));
  await attack();
  expect(other.hasKeyword('強制防御')).toBe(true);
});
test('義勇馬エニフは登場時に強制防御を付け、戦闘勝利時に相手の方が多ければ1枚引く', async () => {
  const { core, owner, opponent } = setup();
  const self = createUnit(owner, '1-3-230'),
    other = createUnit(opponent, '1-0-009');
  owner.field.push(self);
  opponent.field.push(other, createUnit(opponent));
  owner.deck.push(createUnit(owner), createUnit(owner));
  await new Stack({ type: 'drive', source: owner, target: self, core }).resolve(core);
  expect(other.hasKeyword('強制防御')).toBe(true);
  const win = () => new Stack({ type: 'win', source: other, target: self, core }).resolve(core);
  await win();
  expect(owner.hand).toHaveLength(1);
  opponent.field.pop();
  await win();
  expect(owner.hand).toHaveLength(1);
});
