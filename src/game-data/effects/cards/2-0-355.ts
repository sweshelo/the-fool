import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-355 残留思念
export const effects: CardEffects = {
  // ■残留思念
  // あなたのユニットが破壊された時、あなたのユニットを1体選ぶ。それにターン終了時まで【不滅】を与える。
  checkBreak: stack =>
    stack.target instanceof Unit &&
    stack.target.owner === stack.processing.owner &&
    EffectHelper.presence(stack, stack.target) === 'leaving' &&
    EffectHelper.isUnitSelectable(stack.core, 'owns', stack.processing.owner),
  onBreak: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '残留思念', '味方1体にターン終了時まで【不滅】を与える');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit.owner === owner && !unit.leaving,
      '【不滅】を与えるユニットを選択してください'
    );
    Effect.keyword(stack, stack.processing, target, '不滅', { event: 'turnEnd', count: 1 });
  },
};
