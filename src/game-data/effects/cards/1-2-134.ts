import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-2-134 複製の技法
export const effects: CardEffects = {
  // ■複製の技法
  // あなたのユニットがフィールドに出た時、フィールドに出たユニットと同じ種族のユニットカードを1枚ランダムで手札に加える。
  checkDrive: stack =>
    stack.source === stack.processing.owner &&
    stack.target instanceof Unit &&
    !!stack.target.catalog.species?.length &&
    stack.processing.owner.hand.length < stack.core.room.rule.player.max.hand,
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    if (!(stack.target instanceof Unit)) return;
    await System.show(stack, '複製の技法', '同じ種族のユニットカードをランダムで1枚手札に加える');
    const species = stack.target.catalog.species ?? [];
    const units = owner.deck.filter(
      card => card instanceof Unit && card.catalog.species?.some(kind => species.includes(kind))
    );
    const [card] = EffectHelper.random(units);
    if (card) Effect.move(stack, stack.processing, card, 'hand');
  },
};
