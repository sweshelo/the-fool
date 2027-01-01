import { expect, test } from 'bun:test';
import { prepareInterceptTests, setupIntercept } from './testing/intercept';

const { createUnit } = await import('@/package/core/testing');
const { Effect } = await import('@/game-data/effects');
const { Stack } = await import('@/package/core/class/stack');
const { Trigger } = await import('@/package/core/class/card');

prepareInterceptTests();

function setup(id: string) {
  const context = setupIntercept(id, '1-0-009', '1-1-002', false);
  const { core, opponent } = context;
  const stack = new Stack({ type: '_messageReceived', source: opponent, core });
  return { ...context, stack };
}

for (const before of [2, 11, 12]) {
  test('狡猾なる欲望は相手のCP増加要求に反応する CP' + before, async () => {
    const { owner, opponent, other, core, stack, card } = setup('2-1-131');
    const draw = createUnit(owner);
    owner.deck.push(draw);
    opponent.cp.current = before;
    Effect.modifyCP(stack, other, opponent, 3);
    const event = stack.children[0];
    expect(event?.source).toBe(other);
    expect(event?.target).toBe(opponent);
    expect(event?.option).toEqual({ type: 'cp', value: 3, actualDiff: Math.min(3, 12 - before) });
    await stack.resolve(core);
    expect(owner.hand).toContain(draw);
    expect(owner.trigger).not.toContain(card);
    expect(opponent.cp.current).toBe(Math.min(12, before + 3) - 3);
  });
}

for (const id of ['2-1-131', '2-2-131']) {
  test(id + 'は増加元か対象が自分の場合とCP減少時には発動しない', async () => {
    const { owner, opponent, own, other, core, stack, card } = setup(id);
    opponent.cp.current = 0;
    Effect.modifyCP(stack, own, opponent, 1);
    Effect.modifyCP(stack, other, owner, 1);
    Effect.modifyCP(stack, other, opponent, -3);
    Effect.modifyCP(stack, other, opponent, -1);
    expect(stack.children.map(s => s.option?.type === 'cp' && s.option.actualDiff)).toEqual([
      1, 1, -1, 0,
    ]);
    await stack.resolve(core);
    expect(owner.trigger).toContain(card);
  });
}

test('パッシブスキルは上限でも敵全体の基本BPを半減し味方全体をターン中強化', async () => {
  const { owner, opponent, other, core, stack, endTurn } = setup('2-2-131');
  owner.field.push(createUnit(owner, '1-1-002'));
  opponent.field.push(createUnit(opponent, '1-0-009'));
  opponent.cp.current = 12;
  Effect.modifyCP(stack, other, opponent, 1);
  await stack.resolve(core);
  expect(opponent.field.map(u => u.bp)).toEqual([2500, 3000]);
  expect(owner.field.map(u => u.currentBP)).toEqual([16000, 15000]);
  await endTurn();
  expect(opponent.field.map(u => u.bp)).toEqual([2500, 3000]);
  expect(owner.field.map(u => u.currentBP)).toEqual([6000, 5000]);
});

test('パッシブスキルは敵がいなければ強化できない', async () => {
  const { owner, opponent, own, other, core, stack, card } = setup('2-2-131');
  opponent.field.pop();
  Effect.modifyCP(stack, other, opponent, 1);
  await stack.resolve(core);
  expect(owner.trigger).toContain(card);
  expect(own.currentBP).toBe(own.bp);
});

test('上限でも死神のランプは発動する', async () => {
  const { owner, opponent, other, core, stack } = setup('2-1-131');
  owner.trigger.splice(0, 1, new Trigger(owner, '1-3-237'));
  opponent.cp.current = 12;
  Effect.modifyCP(stack, other, opponent, 3);
  await stack.resolve(core);
  expect(opponent.cp.current).toBe(8);
});

test('紫ゲージの上下限で要求量と差分を記録し、黒の旋律は減少要求に反応する', async () => {
  const { owner, own, core } = setupIntercept('2-3-158', '2-0-025', '1-1-002');
  const stack = new Stack({ type: '_messageReceived', source: owner, core });
  owner.purple = 4;
  await Effect.modifyPurple(stack, own, owner, 2);
  await Effect.modifyPurple(stack, own, owner, 1);
  expect(stack.children[0]?.source).toBe(own);
  expect(stack.children[0]?.target).toBe(owner);
  expect(stack.children.map(s => s.option)).toEqual([
    { type: 'purple', value: 2, actualDiff: 1 },
    { type: 'purple', value: 1, actualDiff: 0 },
  ]);
  owner.purple = 1;
  await Effect.modifyPurple(stack, own, owner, -2);
  await Effect.modifyPurple(stack, own, owner, -1);
  expect(stack.children.slice(2).map(s => s.option)).toEqual([
    { type: 'purple', value: -2, actualDiff: -1 },
    { type: 'purple', value: -1, actualDiff: 0 },
  ]);
  await stack.resolve(core);
  expect(owner.purple).toBe(2);
});
