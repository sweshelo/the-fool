import { expect, test } from 'bun:test';

const { EffectHelper } = await import('@/game-data/effects');
const { createTestContext, createUnit } = await import('@/package/core/testing');
const { Stack } = await import('@/package/core/class/stack');

function setup() {
  const { core } = createTestContext();
  const owner = core.getTurnPlayer();
  const attacker = createUnit(owner);
  const blocker = createUnit(owner.opponent);
  owner.field.push(attacker);
  owner.opponent.field.push(blocker);
  const stack = Object.assign(
    new Stack({ type: 'battle', source: attacker, target: blocker, core }),
    {
      processing: attacker,
    }
  );
  return { stack, attacker, blocker };
}

test('battleUnits は処理中のカードの所有者から見た own と opponent を返す', () => {
  const { stack, attacker, blocker } = setup();
  expect(EffectHelper.battleUnits(stack)).toEqual({ own: attacker, opponent: blocker });
  stack.processing = blocker;
  expect(EffectHelper.battleUnits(stack)).toEqual({ own: blocker, opponent: attacker });
});

test('battleUnits は離脱予定の防御側や再登場した攻撃側を戦闘対象に含めない', () => {
  const { stack, attacker, blocker } = setup();
  blocker.leaving = { destination: 'trash', stackId: stack.id };
  expect(EffectHelper.battleUnits(stack)).toBeUndefined();
  blocker.leaving = undefined;
  attacker.reset();
  expect(EffectHelper.battleUnits(stack)).toBeUndefined();
});
