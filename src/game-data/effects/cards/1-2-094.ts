import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-2-094 サクリファイス・サモン
export const effects: CardEffects = {
  // ■サクリファイス・サモン
  // あなたのユニットが破壊された時、あなたの捨札にあるユニットカードを2枚までランダムで手札に加える。
  checkBreak: stack => {
    const owner = stack.processing.owner;
    return (
      stack.target instanceof Unit &&
      stack.target.owner === owner &&
      owner.hand.length < stack.core.room.rule.player.max.hand &&
      owner.trash.some(card => card instanceof Unit)
    );
  },
  onBreak: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, 'サクリファイス・サモン', '捨札からユニットカードを2枚まで回収');
    for (const card of EffectHelper.random(
      owner.trash.filter(card => card instanceof Unit),
      Math.min(2, stack.core.room.rule.player.max.hand - owner.hand.length)
    ))
      Effect.move(stack, self, card, 'hand');
  },
};
