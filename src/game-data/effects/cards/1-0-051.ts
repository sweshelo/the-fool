import { type Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-051 バルバトス
export const effects: CardEffects = {
  // ■バルバトスの強弓
  // このユニットがフィールドに出た時、対戦相手のユニットを1体選ぶ。それの基本BPを-4000する。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (!EffectHelper.isUnitSelectable(stack.core, 'opponents', owner)) return;

    await System.show(stack, 'バルバトスの強弓', '基本BP-4000');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      'opponents',
      '基本BPを下げるユニットを選択してください'
    );
    Effect.modifyBP(stack, self, target, -4000, { isBaseBP: true });
  },
};
