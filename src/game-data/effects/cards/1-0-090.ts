import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-090 チェックメイト
export const effects: CardEffects = {
  // ■チェックメイト
  // あなたのユニットがプレイヤーアタックに成功した時、対戦相手は手札を1枚ランダムで捨てる。
  checkPlayerAttack: stack => {
    const owner = stack.processing.owner;
    return stack.target === owner.opponent && owner.opponent.hand.length > 0;
  },
  onPlayerAttack: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    const [card] = EffectHelper.random(owner.opponent.hand);
    if (!card) return;

    await System.show(stack, 'チェックメイト', '相手の手札を1枚破壊');
    Effect.handes(stack, self, card);
  },
};
