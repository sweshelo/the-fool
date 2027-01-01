import { EffectHelper } from '@/game-data/effects/engine/helper';
import type { CardEffects, StackWithCard } from '../schema/types';
import { System } from '@/game-data/effects/engine/system';
import { Effect } from '@/game-data/effects/engine/effect';
import type { Unit } from '@/package/core/class/card';

// 2-2-019 ミラージュキャット
export const effects: CardEffects = {
  // ■ミラージュイミテイション
  // このユニットがフィールドに出た時、対戦相手のユニットを1体選ぶ。それの基本BPをこのユニットと同じにする。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    if (!EffectHelper.isUnitSelectable(stack.core, 'opponents', stack.processing.owner)) return;
    await System.show(stack, 'ミラージュイミテイション', '基本BPを同じにする');
    const [target] = await EffectHelper.pickUnit(
      stack,
      stack.processing.owner,
      'opponents',
      'BPを同じにするユニットを選択してください'
    );
    Effect.modifyBP(stack, stack.processing, target, stack.processing.bp - target.bp, {
      isBaseBP: true,
    });
  },
};
