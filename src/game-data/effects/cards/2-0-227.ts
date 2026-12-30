import { Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-227 はにわの洞窟
export const effects: CardEffects = {
  // ■はにわの洞窟
  // あなたのユニットが戦闘によって破壊された時、破壊されたユニットと同じユニットカードをデッキから3枚まで手札に加える。
  checkBreak: stack => {
    const { target } = stack;
    const owner = stack.processing.owner;
    return (
      target instanceof Unit &&
      target.owner === owner &&
      stack.option?.type === 'break' &&
      stack.option.cause === 'battle' &&
      owner.hand.length < stack.core.room.rule.player.max.hand &&
      owner.deck.some(card => card.catalogId === target.catalogId)
    );
  },
  onBreak: async (stack: StackWithCard) => {
    if (!(stack.target instanceof Unit)) return;
    await System.show(stack, 'はにわの洞窟', '破壊されたユニットと同じカードを3枚まで手札に加える');
    const { catalogId } = stack.target;
    stack.processing.owner.deck
      .filter(card => card.catalogId === catalogId)
      .slice(0, 3)
      .forEach(card => Effect.move(stack, stack.processing, card, 'hand'));
  },
};
