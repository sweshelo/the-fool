import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-249 メテオスコール
export const effects: CardEffects = {
  // ■メテオスコール
  // あなたのユニットがアタックした時、対戦相手の全てのユニットに3000ダメージを与える。
  checkAttack: stack =>
    stack.source === stack.processing.owner && stack.processing.owner.opponent.field.length > 0,
  onAttack: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, 'メテオスコール', '敵全体に3000ダメージ');
    for (const unit of owner.opponent.field) Effect.damage(stack, stack.processing, unit, 3000);
  },
};
