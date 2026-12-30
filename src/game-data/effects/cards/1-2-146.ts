import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-2-146 黒炎浸蝕
export const effects: CardEffects = {
  // ■黒炎浸蝕
  // あなたのユニットがクロックアップした時、対戦相手のユニットを1体選ぶ。それを破壊する。
  checkClockup: stack =>
    stack.target instanceof Unit &&
    stack.target.owner === stack.processing.owner &&
    EffectHelper.isUnitSelectable(stack.core, 'opponents', stack.processing.owner),
  onClockup: async (stack: StackWithCard) => {
    await System.show(stack, '黒炎浸蝕', 'ユニットを破壊');
    const [target] = await EffectHelper.pickUnit(
      stack,
      stack.processing.owner,
      'opponents',
      '破壊するユニットを選択してください'
    );
    Effect.break(stack, stack.processing, target);
  },
};
