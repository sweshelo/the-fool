import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-130 ヴァンパイアアイ
export const effects: CardEffects = {
  // ■ヴァンパイアアイ
  // あなたのユニットがプレイヤーアタックに成功した時、対戦相手のトリガーゾーンにあるカードを1枚ランダムで破壊する。
  checkPlayerAttack: stack => {
    const owner = stack.processing.owner;
    return stack.target === owner.opponent && owner.opponent.trigger.length > 0;
  },
  onPlayerAttack: async (stack: StackWithCard) => {
    const self = stack.processing;
    const [card] = EffectHelper.random(self.owner.opponent.trigger);
    if (!card) return;

    await System.show(stack, 'ヴァンパイアアイ', 'トリガーゾーンを1枚破壊');
    Effect.break(stack, self, card);
  },
};
