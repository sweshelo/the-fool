import type { CardEffects, StackWithCard } from '../schema/types';
import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';

// AI-055 閉幕後の拍手
// ■閉幕後の拍手
// 対戦相手のターン終了時、あなたのフィールドにユニットが0体で、対戦相手のフィールドにユニットが3体以上いる場合、あなたのデッキからコストの異なるユニットカードを3枚までランダムで手札に加える。
export const effects: CardEffects = {
  checkTurnEnd: (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    const opponent = owner.opponent;
    return (
      stack.source === opponent &&
      !owner.field.length &&
      opponent.field.length >= 3 &&
      owner.deck.some(card => card instanceof Unit)
    );
  },
  onTurnEnd: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, '閉幕後の拍手', 'コストの異なるユニットカードを3枚まで引く');
    const costs = new Set<number>();
    for (const card of EffectHelper.shuffle(owner.deck)) {
      if (!(card instanceof Unit) || costs.has(card.catalog.cost)) continue;
      costs.add(card.catalog.cost);
      Effect.move(stack, self, card, 'hand');
      if (costs.size === 3) break;
    }
  },
};
