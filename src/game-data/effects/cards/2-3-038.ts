import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-3-038 天啓の幻光
export const effects: CardEffects = {
  // ■天啓の幻光
  // あなたのユニットがフィールドに出た時、あなたのユニットを1体選ぶ。それに【加護】を与える。あなたの全てのユニットに【神託】を与える。
  checkDrive: stack =>
    stack.source === stack.processing.owner &&
    EffectHelper.isUnitSelectable(stack.core, 'owns', stack.processing.owner),
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '天啓の幻光', '味方1体に【加護】を与える\n味方全体に【神託】を与える');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit.owner === owner && !unit.leaving,
      '【加護】を与えるユニットを選択してください'
    );
    Effect.keyword(stack, stack.processing, target, '加護');
    for (const unit of owner.field) Effect.keyword(stack, stack.processing, unit, '神託');
  },
};
