import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-137 白浜のオトタチバナ
export const effects: CardEffects = {
  // ■さざ波の囁き
  // あなたのユニットが破壊された時、あなたのユニットを1体選ぶ。それに【不屈】を与える。
  onBreak: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (!(stack.target instanceof Unit) || stack.target.owner !== owner) return;
    const filter = (unit: Unit) => !unit.leaving && unit.owner === owner;
    if (!EffectHelper.isUnitSelectable(stack.core, filter, owner)) return;
    await System.show(stack, 'さざ波の囁き', '味方1体に【不屈】を与える');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      filter,
      '【不屈】を与えるユニットを選択してください'
    );
    Effect.keyword(stack, self, target, '不屈');
  },
};
