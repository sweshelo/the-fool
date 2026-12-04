import { Unit } from '@/package/core/class/card';
import type { Card } from '@/package/core/class/card';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

const getTargets = (stack: StackWithCard): Card[] =>
  stack.processing.owner.opponent.hand.filter(
    card =>
      (card.catalog.type === 'unit' || card.catalog.type === 'advanced_unit') &&
      card.catalog.cost <= 1
  );

export const effects: CardEffects = {
  // ■災厄の教室
  // 対戦相手のユニットがオーバークロックした時、対戦相手は手札にあるコスト1以下のユニットをすべて捨てる。
  checkOverclock: (stack: StackWithCard): boolean =>
    stack.target instanceof Unit &&
    stack.target.owner.id === stack.processing.owner.opponent.id &&
    getTargets(stack).length > 0,

  onOverclock: async (stack: StackWithCard): Promise<void> => {
    await System.show(stack, '災厄の教室', 'コスト1以下のユニットを全て捨てる');
    getTargets(stack).forEach(card => Effect.break(stack, stack.processing, card));
  },
};
