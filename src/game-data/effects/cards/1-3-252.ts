import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-252 災厄の火蜂
export const effects: CardEffects = {
  // ■災厄の火蜂
  // あなたのユニットがフィールドに出た時、対戦相手のユニットからランダムで2体に5000ダメージを与える。
  checkDrive: stack =>
    stack.source === stack.processing.owner && stack.processing.owner.opponent.field.length > 0,
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '災厄の火蜂', 'ランダムな敵2体に5000ダメージ');
    for (const unit of EffectHelper.random(owner.opponent.field, 2))
      Effect.damage(stack, stack.processing, unit, 5000);
  },
};
