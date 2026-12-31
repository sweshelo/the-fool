import { expect, test } from 'bun:test';
import { prepareInterceptTests } from '@/game-data/effects/testing/intercept';
const { createTestContext, createUnit } = await import('@/package/core/testing');
prepareInterceptTests();
const { Effect } = await import('@/game-data/effects');
const { Stack } = await import('@/package/core/class/stack');

function setup(slots: number) {
  const { core } = createTestContext();
  const owner = core.getTurnPlayer();
  const stack = new Stack({ core, type: '_messageReceived', source: owner });
  while (owner.trigger.length < core.room.rule.player.max.trigger - slots)
    owner.trigger.push(createUnit(owner, '1-0-009'));
  const put = (id = '2-3-008') => {
    const unit = createUnit(owner, id);
    owner.field.push(unit);
    return unit;
  };
  return { owner, core, stack, put };
}
test('ジェシカは登場ターンに行動できる', async () => {
  const { core, owner } = setup(1);
  const unit = createUnit(owner, '2-3-008');
  await core.drive(owner, unit);
  expect(unit.active).toBe(true);
  expect(unit.hasKeyword('行動制限')).toBe(false);
});

for (const deleted of [true, false]) {
  for (const slots of [0, 1])
    test('ジェシカの' + (deleted ? '消滅' : '破壊') + 'を置換 空き' + slots, async () => {
      const { owner, core, stack, put } = setup(slots);
      const unit = put();
      if (deleted) Effect.delete(stack, unit, unit);
      else Effect.break(stack, unit, unit);
      await stack.resolve(core);
      expect(owner.field).toHaveLength(0);
      expect(owner.trigger).toHaveLength(4);
      expect(owner.trigger.includes(unit)).toBe(slots === 1);
      expect(owner.trash.includes(unit)).toBe(!deleted && slots === 0);
      expect(owner.delete.includes(unit)).toBe(deleted && slots === 0);
    });

  test(
    '同時移動で最後の枠に先着した後は元の移動先を維持 ' + (deleted ? '消滅' : '破壊'),
    async () => {
      const { owner, core, stack, put } = setup(1);
      const first = put(),
        second = put();
      if (deleted) {
        Effect.break(stack, first, first);
        Effect.delete(stack, first, second);
      } else {
        Effect.delete(stack, first, first);
        Effect.break(stack, first, second);
      }
      await stack.resolve(core);
      expect(owner.trigger).toHaveLength(4);
      expect(owner.trigger.at(-1)).toBe(first);
      expect(owner.field).toHaveLength(0);
      expect(owner.trash).toEqual(deleted ? [] : [second]);
      expect(owner.delete).toEqual(deleted ? [second] : []);
    }
  );
}
test('満杯時はシャドウ・アリスと通常のセット、手札への移動を捨札に送る', async () => {
  const { owner, core, stack, put } = setup(0);
  const alice = put('2-3-105'),
    set = put('1-0-009'),
    hand = put('1-0-009');
  while (owner.hand.length < core.room.rule.player.max.hand) owner.hand.push(createUnit(owner));
  Effect.break(stack, alice, alice);
  Effect.bounce(stack, alice, set, 'trigger');
  Effect.bounce(stack, alice, hand, 'hand');
  await stack.resolve(core);
  expect(owner.trigger).toHaveLength(4);
  expect(owner.hand).toHaveLength(7);
  expect(owner.trash).toEqual([alice, set, hand]);
});
test('複製とウィルスは行き先に空きがなくても捨札に残らない', async () => {
  const { owner, core, stack, put } = setup(0);
  const copy = put(),
    virus = put('＜ウィルス・炎＞');
  copy.isCopy = true;
  Effect.break(stack, copy, copy);
  Effect.bounce(stack, copy, virus, 'trigger');
  await stack.resolve(core);
  expect(owner.field).toHaveLength(0);
  expect(owner.trigger).toHaveLength(4);
  expect(owner.trash).toHaveLength(0);
});
