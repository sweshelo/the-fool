import { Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-1-128 底なしの流砂
export const effects: CardEffects = {
  // ■底なしの流砂
  // 対戦相手のユニットが破壊された時、対戦相手の手札、捨札、デッキから同名のカードを全て消滅させる。
  checkBreak: stack =>
    stack.target instanceof Unit && stack.target.owner === stack.processing.owner.opponent,
  onBreak: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    if (!(stack.target instanceof Unit)) return;

    await System.show(stack, '底なしの流砂', '相手の手札・捨札・デッキから同名カードを全て消滅');
    const opponent = owner.opponent;
    for (const card of [...opponent.hand, ...opponent.trash, ...opponent.deck]) {
      if (card.catalogId === stack.target.catalogId) Effect.delete(stack, self, card);
    }
  },
};
