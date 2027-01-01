import { expect, test } from 'bun:test';

const { EffectHelper } = await import('@/game-data/effects');
const { createTestContext, createUnit } = await import('@/package/core/testing');
const { Stack } = await import('@/package/core/class/stack');

test('presence: 同一個体のまま場にいれば present、離脱予定があれば leaving', () => {
  const { core } = createTestContext();
  const owner = core.getTurnPlayer();
  const unit = createUnit(owner);
  owner.field.push(unit);
  const stack = new Stack({ type: 'drive', source: owner, target: unit, core });

  expect(EffectHelper.presence(stack, unit)).toBe('present');

  unit.leaving = { destination: 'trash', stackId: stack.id };
  expect(EffectHelper.presence(stack, unit)).toBe('leaving');
});

test('presence: 場を離れたら gone。同じオブジェクトが再び場に出ても gone', () => {
  const { core } = createTestContext();
  const owner = core.getTurnPlayer();
  const unit = createUnit(owner);
  owner.field.push(unit);
  const stack = new Stack({ type: 'drive', source: owner, target: unit, core });

  owner.field = owner.field.filter(u => u.id !== unit.id);
  unit.reset();
  owner.trash.push(unit);
  expect(EffectHelper.presence(stack, unit)).toBe('gone');

  owner.trash = owner.trash.filter(u => u.id !== unit.id);
  owner.field.push(unit);
  expect(EffectHelper.presence(stack, unit)).toBe('gone');
});

test('presence: source も判定でき、source / target 以外や Unit 以外は undefined', () => {
  const { core } = createTestContext();
  const owner = core.getTurnPlayer();
  const source = createUnit(owner);
  const target = createUnit(owner.opponent);
  const other = createUnit(owner);
  owner.field.push(source, other);
  owner.opponent.field.push(target);
  const stack = new Stack({ type: 'break', source, target, core });

  expect(EffectHelper.presence(stack, source)).toBe('present');
  expect(EffectHelper.presence(stack, target)).toBe('present');
  expect(EffectHelper.presence(stack, other)).toBeUndefined();
  expect(EffectHelper.presence(stack, owner)).toBeUndefined();
  expect(EffectHelper.presence(stack, undefined)).toBeUndefined();
});
