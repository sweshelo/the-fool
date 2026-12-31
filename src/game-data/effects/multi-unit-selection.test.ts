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

for (const count of [0, 1, 2, 3])
  test('チェーンバインドの選択可能数 ' + count, async () => {
    const { core, owner, opponent, own, other, resolve, card } = setupIntercept(
      'PR-046',
      '1-0-009',
      '1-0-007',
      false
    );
    const stack = new Stack({ type: '_messageReceived', core, source: owner });
    Effect.keyword(stack, own, other, '加護');
    for (let i = 0; i < count; i++) opponent.field.push(createUnit(opponent));
    await resolve('playerAttack', other, owner);
    expect(other.active).toBe(true);
    expect(owner.trigger.includes(card)).toBe(count === 0);
    expect(opponent.field.filter(unit => !unit.active)).toHaveLength(Math.min(count, 2));
  });
test('エターナル・シャインは行動権を消費できる自ユニット2体が必要で、相手は1体でもよい', async () => {
  const { owner, own, other, opponent, resolve, card } = setupIntercept(
    '1-2-143',
    '1-1-075',
    '1-0-007',
    false
  );
  const ally = createUnit(owner);
  owner.field.push(ally);
  ally.active = false;
  await resolve('turnStart', opponent);
  expect(owner.trigger).toContain(card);
  expect(own.active).toBe(true);
  ally.active = true;
  await resolve('turnStart', opponent);
  expect([own, ally, other].some(unit => unit.active)).toBe(false);
  expect(owner.trash).toContain(card);
});
test('サイレントウィッシュは自分から1体と相手から2体を選ぶ', async () => {
  const { owner, own, opponent, resolve } = setupIntercept('PR-114', '1-0-036', '1-0-007');
  owner.field.push(createUnit(owner));
  opponent.field.push(createUnit(opponent), createUnit(opponent));
  await resolve('drive', owner, own);
  expect(owner.field.filter(unit => unit.hasKeyword('沈黙'))).toHaveLength(1);
  expect(opponent.field.filter(unit => unit.hasKeyword('沈黙'))).toHaveLength(2);
});
for (const choice of ['1', '2'])
  test('閃光妖術の選略 ' + choice, async () => {
    const { owner, opponent, autoResponder, endTurn } = setupIntercept(
      '2-2-140',
      '1-1-075',
      '1-0-007'
    );
    opponent.field.push(createUnit(opponent));
    autoResponder.setHandler('option', () => [choice]);
    await endTurn();
    expect(owner.delete).toHaveLength(choice === '1' ? 1 : 0);
    expect(opponent.delete).toHaveLength(choice === '1' ? 1 : 0);
    expect(opponent.field.filter(unit => unit.hasKeyword('呪縛'))).toHaveLength(
      choice === '2' ? 2 : 0
    );
  });
test('アステロイドガールはオーバークロック時に異なる2体を強化する', async () => {
  const { core, owner } = setup();
  const self = createUnit(owner, '1-3-117'),
    ally = createUnit(owner, '1-0-009');
  self.lv = 3;
  owner.field.push(self, ally);
  const before = self.bp;
  await new Stack({ type: 'overclock', source: self, target: self, core }).resolve(core);
  expect(self.bp).toBe(before + 2000);
  expect(ally.bp).toBe(8000);
  expect(owner.field.every(unit => unit.hasKeyword('不屈'))).toBe(true);
});
test('老獪な一撃はブロック側からも相手2体の基本BPを下げる', async () => {
  const { opponent, battle, own } = setupIntercept('2-0-229', '1-3-030', '1-0-007', false);
  opponent.field.push(createUnit(opponent, '1-0-009'));
  await battle();
  expect(opponent.field.map(unit => unit.bp)).toEqual([5000, 4000]);
  expect(own.bp).toBe(5000);
});
test('火のエレメント・コアは赤2体でCPを増やし、相手のトリガーゾーンが空なら登場時にダメージを与える', async () => {
  const turn = setupIntercept('PR-035', '1-0-009', '1-0-007');
  await turn.resolve('turnStart', turn.owner);
  expect(turn.owner.trigger).toContain(turn.card);
  turn.owner.field.push(createUnit(turn.owner));
  await turn.resolve('turnStart', turn.owner);
  expect(turn.owner.cp.current).toBe(3);
  const { opponent, owner, own, other, resolve } = setupIntercept('PR-035', '1-0-009', '1-0-007');
  opponent.trigger.push(new Trigger(opponent, '1-4-036'));
  await resolve('drive', owner, own);
  expect(other.currentBP).toBe(7000);
  opponent.trigger.pop();
  await resolve('drive', owner, own);
  expect(other.currentBP).toBe(4000);
});
for (const life of [3, 4])
  test('創造神の涙はライフで対象数が変わる ライフ' + life, async () => {
    const { owner, opponent, endTurn } = setupIntercept('PR-068', '1-1-075', '1-0-007', false);
    owner.life.current = life;
    opponent.field.push(createUnit(opponent));
    await endTurn();
    expect(opponent.field.filter(unit => !unit.active)).toHaveLength(life === 3 ? 2 : 1);
  });
test('ラピッド・ファイアは戦闘に反応せず、効果で破壊予定の個体を除外する', async () => {
  const { owner, core, opponent, own, other, card } = setupIntercept(
    '2-2-135',
    '1-0-009',
    '1-0-001'
  );
  const first = new Stack({ type: '_messageReceived', core, source: owner });
  Effect.damage(first, own, other, 1000, 'battle');
  await first.resolve(core);
  expect(owner.trigger).toContain(card);
  const second = new Stack({ type: '_messageReceived', core, source: owner });
  const a = createUnit(opponent, '1-0-009'),
    b = createUnit(opponent, '1-0-007');
  opponent.field.push(a, b);
  Effect.damage(second, own, other, 2000);
  await second.resolve(core);
  expect(opponent.trash).toContain(other);
  expect(a.currentBP).toBe(3000);
  expect(b.currentBP).toBe(4000);
});
