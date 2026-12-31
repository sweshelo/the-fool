import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-369 憂鬱な季節
export const effects: CardEffects = {
  // ■憂鬱な季節
  // あなたのターン終了時、あなたの手札が1枚以上の場合、お互いのプレイヤーは手札を1枚ランダムで捨てる。あなたは捨札からカードを1枚ランダムで手札に加える。
  checkTurnEnd: stack => {
    const owner = stack.processing.owner;
    return stack.source === owner && owner.hand.length > 0;
  },
  onTurnEnd: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;

    await System.show(stack, '憂鬱な季節', 'お互いに手札をランダムで1枚捨てる\n捨札から1枚回収');
    for (const player of stack.core.players) {
      const [card] = EffectHelper.random(player.hand);
      if (card) Effect.break(stack, self, card);
    }
    const [card] = EffectHelper.random(owner.trash);
    if (card) Effect.move(stack, self, card, 'hand');
  },
};
