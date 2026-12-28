import type { CardEffects, StackWithCard } from '../schema/types';
import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';

// AI-009 飛び火注意報
// ■飛び火注意報
// 対戦相手のユニットがフィールドに出た時、それに4000ダメージを与える。この効果でそのユニットを破壊した場合、対戦相手のトリガーゾーンにあるカードをランダムで1枚破壊する。
export const effects: CardEffects = {
  checkDrive: (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    const opponent = owner.opponent;
    return (
      stack.target instanceof Unit &&
      EffectHelper.presence(stack, stack.target) === 'present' &&
      stack.target.owner === opponent
    );
  },
  onDrive: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    const opponent = owner.opponent;
    const target = stack.target;
    if (!(target instanceof Unit)) return;
    await System.show(stack, '飛び火注意報', '4000ダメージで破壊すると伏せ札を破壊');
    if (Effect.damage(stack, self, target, 4000))
      EffectHelper.random(opponent.trigger).forEach(card => Effect.break(stack, self, card));
  },
};
