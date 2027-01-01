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
    // 破壊された自身はまだフィールドにいるため、離脱中のユニットを除く
    const ownFilter = (unit: Unit) => unit.owner === owner && !unit.leaving && unit.lv < 3;
    const opponentFilter = (unit: Unit) => unit.owner === owner.opponent && unit.lv < 3;
    await EffectHelper.combine(stack, [
      {
        title: '熱血応援歌',
        description: '自ユニットのレベル+1',
        condition: EffectHelper.isUnitSelectable(stack.core, ownFilter, owner),
        effect: async () => {
          const [target] = await EffectHelper.pickUnit(
            stack,
            owner,
            ownFilter,
            'レベルを上げる味方ユニットを選択してください'
          );
          Effect.clock(stack, self, target, 1);
        },
      },
      {
        title: '熱血応援歌',
        description: '相手ユニットのレベル+1',
        condition: EffectHelper.isUnitSelectable(stack.core, opponentFilter, owner),
        effect: async () => {
          const [target] = await EffectHelper.pickUnit(
            stack,
            owner,
            opponentFilter,
            'レベルを上げる敵ユニットを選択してください'
          );
          Effect.clock(stack, self, target, 1);
        },
      },
    ]);
  },
};
