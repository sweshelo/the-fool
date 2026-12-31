import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-2-125 死人召喚
export const effects: CardEffects = {
  // ■死人召喚
  // あなたがプレイヤーアタックを受けた時、あなたの捨札にあるユニットカードを1枚ランダムで手札に加える。
  checkPlayerAttack: stack => {
    const owner = stack.processing.owner;
    return (
      stack.target === owner &&
      owner.hand.length < stack.core.room.rule.player.max.hand &&
      owner.trash.some(card => card instanceof Unit)
    );
  },
  onPlayerAttack: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, '死人召喚', '捨札からユニットカードを1枚回収');
    const [card] = EffectHelper.random(owner.trash.filter(card => card instanceof Unit));
    if (card) Effect.move(stack, self, card, 'hand');
  },
};
