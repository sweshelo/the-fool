import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-006 ヴァイス・ヘルメス
export const effects: CardEffects = {
  // ■エリミネイト
  // このユニットがフィールドに出た時、対戦相手の行動済ユニットを1体選ぶ。それを消滅させる。このユニットの行動権を回復する。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const filter = (unit: Unit) => unit.owner === owner.opponent && !unit.leaving && !unit.active;

    await EffectHelper.combine(stack, [
      {
        title: 'エリミネイト',
        description: '行動済ユニットを消滅',
        condition: EffectHelper.isUnitSelectable(stack.core, filter, owner),
        effect: async () => {
          const [target] = await EffectHelper.pickUnit(
            stack,
            owner,
            filter,
            '消滅させるユニットを選択してください'
          );
          Effect.delete(stack, self, target);
        },
      },
      {
        title: 'エリミネイト',
        description: '自身の行動権を回復',
        condition: !self.active,
        effect: () => Effect.activate(stack, self, self, true),
      },
    ]);
  },
};
