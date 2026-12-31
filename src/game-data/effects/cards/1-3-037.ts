import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-037 死者潜伏
export const effects: CardEffects = {
  // ■死者潜伏
  // あなたのユニットが破壊された時、あなたの捨札にあるユニットカードを1枚ランダムで手札に加える。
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
    await System.show(stack, '死者潜伏', '捨札からユニットカードを1枚回収');
    const [card] = EffectHelper.random(owner.trash.filter(card => card instanceof Unit));
    if (card) Effect.move(stack, self, card, 'hand');
  },
};
