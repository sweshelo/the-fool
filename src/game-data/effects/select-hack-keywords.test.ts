import { expect, test } from 'bun:test';
import { prepareInterceptTests, setupIntercept } from './testing/intercept';
const { createUnit, createTestContext } = await import('@/package/core/testing');
const { Effect, EffectHelper } = await import('@/game-data/effects');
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

test('イナバハンターは通常候補より優先され、加護が付くと選択肢から外れる', async () => {
  const { core, owner, opponent, autoResponder } = setup();
  const hunter = createUnit(owner, '1-4-316'),
    normal = createUnit(owner, '1-0-009');
  owner.field.push(normal, hunter);
  await new Stack({ type: 'drive', source: owner, target: hunter, core }).resolve(core);
  expect(hunter.hasKeyword('セレクトハック')).toBe(true);
  const stack = new Stack({ type: '_messageReceived', core, source: opponent });
  const choices: string[][] = [];
  autoResponder.setHandler('unit', (_, payload) => {
    const ids = payload.choices?.items?.map(item => item.id) ?? [];
    choices.push(ids);
    return ids.slice(0, 1);
  });
  const select = () =>
    EffectHelper.pickUnit(stack, opponent, 'opponents', 'ユニットを選択してください');
  await select();
  Effect.keyword(stack, normal, hunter, '加護');
  await select();
  expect(choices).toEqual([[hunter.id], [normal.id]]);
});
test('哀音ヘイムダルは自傷と戦闘ダメージでは反応せず、相手の効果ダメージで基本BPを下げる', async () => {
  const { core, owner, opponent } = setup();
  const self = createUnit(owner, '2-1-118'),
    other = createUnit(opponent, '1-0-007');
  owner.field.push(self);
  opponent.field.push(other);
  await new Stack({ type: 'drive', source: owner, target: self, core }).resolve(core);
  expect(self.hasKeyword('セレクトハック')).toBe(true);
  const stack = new Stack({ type: '_messageReceived', source: owner, core });
  Effect.damage(stack, self, self, 1000);
  Effect.damage(stack, other, self, 1000, 'battle');
  await stack.resolve(core);
  expect(other.bp).toBe(7000);
  const next = new Stack({ type: '_messageReceived', source: opponent, core });
  Effect.damage(next, other, self, 1000);
  await next.resolve(core);
  expect(other.bp).toBe(4000);
});
test('勇王の鎧は相手の登場時に発動し、ターン終了時に基本BPだけが残る', async () => {
  const { own, owner, other, opponent, resolve, endTurn } = setupIntercept(
    '2-3-045',
    '1-3-030',
    '1-0-007',
    false
  );
  await resolve('drive', owner, own);
  expect(own.bp).toBe(5000);
  await resolve('drive', opponent, other);
  const flags = () => [
    own.hasKeyword('固着'),
    own.hasKeyword('秩序の盾'),
    own.hasKeyword('セレクトハック'),
  ];
  expect(flags()).toEqual([true, true, true]);
  await endTurn();
  expect(flags()).toEqual([false, false, false]);
  expect(own.bp).toBe(7000);
});
test('自然の摂理は登場した個体を強化する', async () => {
  const { owner, own, resolve } = setupIntercept('2-0-062', '1-3-030', '1-0-007');
  const ally = createUnit(owner, '1-0-009');
  owner.field.push(ally);
  await resolve('drive', owner, ally);
  expect(ally.bp).toBe(7000);
  expect(ally.hasKeyword('セレクトハック')).toBe(true);
  expect(own.hasKeyword('セレクトハック')).toBe(false);
});
test('マジカル・プランターは行動権と基本BPに加えてキーワードを1つ付与する', async () => {
  const { own, other, opponent, resolve } = setupIntercept('PR-184', '1-3-030', '1-0-007', false);
  own.active = false;
  await resolve('attack', opponent, other);
  expect(own.active).toBe(true);
  expect(own.bp).toBe(6000);
  expect(
    [own.hasKeyword('不屈'), own.hasKeyword('貫通'), own.hasKeyword('セレクトハック')].filter(
      Boolean
    )
  ).toHaveLength(1);
});
test('窈窕たる世界は自ターン開始でCPとドロー、相手ターン開始で選択強化', async () => {
  const ownTurn = setupIntercept('PR-231', '1-3-030', '1-0-007');
  ownTurn.owner.deck.push(createUnit(ownTurn.owner));
  await ownTurn.resolve('turnStart', ownTurn.owner);
  expect(ownTurn.owner.cp.current).toBe(3);
  expect(ownTurn.owner.hand).toHaveLength(1);
  const { owner, opponent, own, resolve } = setupIntercept('PR-231', '1-3-030', '1-0-007', false);
  await resolve('turnStart', opponent);
  expect(owner.hand).toHaveLength(0);
  expect(own.bp).toBe(7000);
  expect(own.hasKeyword('秩序の盾')).toBe(true);
  expect(own.hasKeyword('セレクトハック')).toBe(true);
});
for (const choice of ['1', '2'])
  test('ONI村長の登場と自ターンの選略 ' + choice, async () => {
    const { core, owner, autoResponder } = setup();
    const self = createUnit(owner, '2-3-122'),
      ally = createUnit(owner, '1-0-009');
    owner.field.push(self, ally);
    autoResponder.setHandler('unit', () => [ally.id]);
    autoResponder.setHandler('option', () => [choice]);
    await new Stack({ type: 'drive', source: owner, target: self, core }).resolve(core);
    expect(ally.hasKeyword('セレクトハック')).toBe(true);
    await new Stack({ type: 'turnStart', source: owner, core }).resolve(core);
    expect(ally.currentBP).toBe(choice === '1' ? 8000 : 9000);
    expect(self.hasKeyword('狂戦士')).toBe(choice === '2');
    await new Stack({ type: 'turnEnd', source: owner, core }).resolve(core);
    expect(ally.currentBP).toBe(choice === '1' ? 8000 : 6000);
    expect(self.hasKeyword('狂戦士')).toBe(false);
  });
