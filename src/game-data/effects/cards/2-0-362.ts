import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-362 夢は大きく
export const effects: CardEffects = {
  // ■夢は大きく
  // あなたのユニットがフィールドに出た時、あなたはデッキからコスト6以上のカードを2枚までランダムで手札に加える。
  checkDrive: stack =>
    stack.source === stack.processing.owner &&
    stack.processing.owner.hand.length < stack.core.room.rule.player.max.hand,
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '夢は大きく', 'コスト6以上のカードを2枚までランダムで手札に加える');
    const cards = owner.deck.filter(card => card.catalog.cost >= 6);
    for (const card of EffectHelper.random(cards, 2))
      Effect.move(stack, stack.processing, card, 'hand');
  },
};
