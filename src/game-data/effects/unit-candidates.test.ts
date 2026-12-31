import { expect, test } from 'bun:test';
import { prepareInterceptTests } from '@/game-data/effects/testing/intercept';
const { createTestContext, createUnit } = await import('@/package/core/testing');
prepareInterceptTests();
const { Effect, EffectHelper } = await import('@/game-data/effects');
const { Stack } = await import('@/package/core/class/stack');

function setup() {
  const { core, autoResponder } = createTestContext();
  const owner = core.getTurnPlayer();
  const other = owner.opponent;
  const own = createUnit(owner);
  const normal = createUnit(other);
  const priority = createUnit(other);
  owner.field.push(own);
  other.field.push(normal, priority);
  const stack = new Stack({ core, source: owner, type: '_messageReceived' });
  return { core, stack, owner, other, own, normal, priority, autoResponder };
}

test('所有者・離脱予定・加護を個別条件の有無によらず事前判定と実選択に適用する', async () => {
  const { core, stack, owner, other, own, normal, priority, autoResponder } = setup();
  normal.leaving = { destination: 'trash', stackId: stack.id };
  Effect.keyword(stack, own, priority, '加護');
  expect(EffectHelper.isUnitSelectable(core, 'opponents', owner)).toBe(false);
  expect(EffectHelper.isUnitSelectable(core, u => u.owner === other, owner)).toBe(false);
  expect(EffectHelper.isUnitSelectable(core, 'owns', owner)).toBe(true);
  expect(EffectHelper.isUnitSelectable(core, 'all', owner, 2)).toBe(false);
  autoResponder.setHandler('unit', () => [normal.id]);
  expect(await EffectHelper.pickUnit(stack, owner, () => true, '選択', 2)).toEqual([own]);
});

for (const empty of [true, false])
  test(
    'セレクトハックを優先して提示した候補から確定する ' + (empty ? '空応答' : '対象外'),
    async () => {
      const { core, stack, owner, own, normal, priority, autoResponder } = setup();
      Effect.keyword(stack, own, priority, 'セレクトハック');
      const prompts: string[][] = [];
      autoResponder.setHandler('unit', (_, payload) => {
        prompts.push(payload.choices?.items?.map(u => u.id) ?? []);
        return empty ? [] : [prompts.length === 1 ? normal.id : priority.id];
      });
      expect(EffectHelper.isUnitSelectable(core, 'opponents', owner, 2)).toBe(true);
      const selected = await EffectHelper.pickUnit(stack, owner, 'opponents', '選択', 2);
      expect(prompts).toEqual([[priority.id], [normal.id]]);
      expect(selected).toEqual([priority, normal]);
    }
  );

test('個別条件に合わない敵と味方のセレクトハックには強制されない', async () => {
  const { stack, owner, own, normal, priority, autoResponder } = setup();
  Effect.keyword(stack, own, priority, 'セレクトハック');
  Effect.keyword(stack, own, own, 'セレクトハック');
  autoResponder.setHandler('unit', () => [normal.id]);
  expect(await EffectHelper.pickUnit(stack, owner, u => u !== priority, '選択')).toEqual([normal]);
});
