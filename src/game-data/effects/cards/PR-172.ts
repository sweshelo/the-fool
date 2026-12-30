import { Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-172 ジャイアントスパーク
export const effects: CardEffects = {
  // ■ジャイアントスパーク
  // あなたのユニットがオーバークロックした時、対戦相手の全ての行動済ユニットに7000ダメージを与える。
  checkOverclock: stack =>
    stack.target instanceof Unit &&
    stack.target.owner === stack.processing.owner &&
    stack.processing.owner.opponent.field.some(unit => !unit.leaving && !unit.active),
  onOverclock: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, 'ジャイアントスパーク', '行動済の敵全体に7000ダメージ');
    for (const unit of owner.opponent.field.filter(unit => !unit.leaving && !unit.active))
      Effect.damage(stack, stack.processing, unit, 7000);
  },
};
