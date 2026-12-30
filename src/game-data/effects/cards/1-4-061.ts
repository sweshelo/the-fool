import { Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-061 ブルーホール
export const effects: CardEffects = {
  // ■ブルーホール
  // 対戦相手のレベル2以上のユニットがフィールドに出た時、対戦相手は手札にあるレベル2以上のユニットカードを全て捨てる。
  checkDrive: stack =>
    stack.source === stack.processing.owner.opponent &&
    stack.target instanceof Unit &&
    stack.target.lv >= 2 &&
    stack.processing.owner.opponent.hand.some(card => card instanceof Unit && card.lv >= 2),
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, 'ブルーホール', '相手は手札のレベル2以上のユニットカードを全て捨てる');
    const cards = owner.opponent.hand.filter(card => card instanceof Unit && card.lv >= 2);
    for (const card of cards) Effect.break(stack, stack.processing, card);
  },
};
