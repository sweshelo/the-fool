import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-062 眠りの森
export const effects: CardEffects = {
  // ■眠りの森
  // あなたがプレイヤーアタックを受けた時、対戦相手の全てのユニットに【沈黙】を与える。
  checkPlayerAttack: stack =>
    stack.target === stack.processing.owner && stack.processing.owner.opponent.field.length > 0,
  onPlayerAttack: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '眠りの森', '敵全体に【沈黙】を与える');
    for (const unit of owner.opponent.field) Effect.keyword(stack, stack.processing, unit, '沈黙');
  },
};
