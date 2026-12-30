import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-137 薙ぎ払い
export const effects: CardEffects = {
  // ■薙ぎ払い
  // ユニットがフィールドに出た時、対戦相手の全てのユニットに1000ダメージを与える。
  checkDrive: stack => stack.processing.owner.opponent.field.length > 0,
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '薙ぎ払い', '敵全体に1000ダメージ');
    for (const unit of owner.opponent.field) Effect.damage(stack, stack.processing, unit, 1000);
  },
};
