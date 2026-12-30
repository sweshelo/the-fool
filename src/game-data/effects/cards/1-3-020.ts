import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-020 アシストソルジャー
export const effects: CardEffects = {
  // ■熱血応援歌
  // このユニットが破壊された時、あなたのユニットを1体選び、それのレベルを+1する。対戦相手のユニットを1体選び、それのレベルを+1する。
  onBreakSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const effects = [owner, owner.opponent].map(player => {
      const filter = (unit: Unit) => unit.owner === player && !unit.leaving && unit.lv < 3;
      return {
        title: '熱血応援歌',
        description: player === owner ? '味方1体のレベル+1' : '敵1体のレベル+1',
        condition: EffectHelper.isUnitSelectable(stack.core, filter, owner),
        effect: async () => {
          const [target] = await EffectHelper.pickUnit(
            stack,
            owner,
            filter,
            'レベルを上げるユニットを選択してください'
          );
          Effect.clock(stack, self, target, 1);
        },
      };
    });
    await EffectHelper.combine(stack, effects);
  },
};
