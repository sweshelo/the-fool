import type { CardEffects, StackWithCard } from '../schema/types';
import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper } from '..';

// AI-024 首斬りシザーズ
// ■主役交代
// このユニットがフィールドに出た時、対戦相手のフィールドにレベル2以上のユニットがいる場合、あなたのユニットを1体選んで破壊する。そうした場合、対戦相手のレベル2以上のユニットを1体選ぶ。それを破壊する。
export const effects: CardEffects = {
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const opponent = owner.opponent;
    const enemy = (unit: Unit) => unit.owner === opponent && unit.lv >= 2;
    if (!opponent.field.some(enemy) || !EffectHelper.isUnitSelectable(stack.core, 'owns', owner))
      return;
    let destroyed = false;
    await EffectHelper.combine(stack, [
      {
        title: '主役交代',
        description: '味方を1体破壊',
        effect: async () => {
          const [ally] = await EffectHelper.pickUnit(
            stack,
            owner,
            'owns',
            '破壊するあなたのユニットを選んでください。'
          );
          Effect.break(stack, self, ally);
          destroyed = ally.leaving?.destination === 'trash';
        },
      },
      {
        title: '主役交代',
        description: 'レベル2以上の敵ユニットを1体破壊',
        condition: EffectHelper.isUnitSelectable(stack.core, enemy, owner),
        effect: async () => {
          if (!destroyed) return;
          const [unit] = await EffectHelper.pickUnit(
            stack,
            owner,
            enemy,
            '破壊する相手のユニットを選んでください。'
          );
          Effect.break(stack, self, unit);
        },
      },
    ]);
  },
};
