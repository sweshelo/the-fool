import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-2-079 火気厳禁
export const effects: CardEffects = {
  // ■火気厳禁
  // 対戦相手のユニットがフィールドに出た時、対戦相手のフィールドにユニットが4体以上いる場合、対戦相手の全てのユニットに3000ダメージを与える。
  checkDrive: stack =>
    stack.source === stack.processing.owner.opponent &&
    stack.processing.owner.opponent.field.length >= 4,
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '火気厳禁', '敵全体に3000ダメージ');
    for (const unit of owner.opponent.field) Effect.damage(stack, stack.processing, unit, 3000);
  },
};
