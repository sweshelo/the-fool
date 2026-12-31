import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-2-138 女神の息吹
export const effects: CardEffects = {
  // ■女神の息吹
  // ターン終了時、あなたの手札が0枚以下の場合、あなたは捨札からカードを2枚ランダムで手札に加える。
  checkTurnEnd: stack => {
    const owner = stack.processing.owner;
    return !owner.hand.length && owner.trash.length > 0;
  },
  onTurnEnd: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, '女神の息吹', '捨札から2枚回収');
    for (const card of EffectHelper.random(
      owner.trash,
      Math.min(2, stack.core.room.rule.player.max.hand - owner.hand.length)
    ))
      Effect.move(stack, self, card, 'hand');
  },
};
