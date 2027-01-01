import type { CardEffects, StackWithCard } from '../schema/types';
import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';

// AI-023 泣き虫マリオネット
// ■涙のアンコール
// このユニットがフィールドに出た時、レベル1のユニットを1体選ぶ。それのレベルを+1する。
// このユニットが破壊された時、ユニットを1体選ぶ。それのレベルを-1する。
export const effects: CardEffects = {
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const first = (unit: Unit) => unit.lv === 1 && !unit.leaving;
    if (!EffectHelper.isUnitSelectable(stack.core, first, owner)) return;
    await System.show(stack, '涙のアンコール', 'レベル+1');
    const [unit] = await EffectHelper.pickUnit(
      stack,
      owner,
      first,
      'レベルを上げるユニットを選んでください。'
    );
    Effect.clock(stack, self, unit, 1);
  },
  onBreakSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const filter = (unit: Unit) => !unit.leaving;
    if (!EffectHelper.isUnitSelectable(stack.core, filter, owner)) return;
    await System.show(stack, '涙のアンコール', 'レベル-1');
    const [unit] = await EffectHelper.pickUnit(
      stack,
      owner,
      filter,
      'レベルを下げるユニットを選んでください。'
    );
    Effect.clock(stack, self, unit, -1);
  },
};
