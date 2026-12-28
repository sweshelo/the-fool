import type { CardEffects, StackWithCard } from '../schema/types';
import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import { selectable } from '../engine/festival';

// AI-023 泣き虫マリオネット
// ■涙のアンコール
// このユニットがフィールドに出た時、ユニットを1体選ぶ。それのレベルを+1する。
// このユニットが破壊された時、ユニットを1体選ぶ。それのレベルを-1する。
export const effects: CardEffects = {
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (!selectable(stack, 'all')) return;
    await System.show(stack, '涙のアンコール', 'レベル+1');
    const [unit] = await EffectHelper.pickUnit(stack, owner, 'all', 'レベルを上げるユニット');
    Effect.clock(stack, self, unit, 1);
  },
  onBreakSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const filter = (unit: Unit) => !unit.leaving;
    if (!selectable(stack, filter)) return;
    await System.show(stack, '涙のアンコール', 'レベル-1');
    const [unit] = await EffectHelper.pickUnit(stack, owner, filter, 'レベルを下げるユニット');
    Effect.clock(stack, self, unit, -1);
  },
};
