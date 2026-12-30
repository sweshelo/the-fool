import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-346 メルトロスト
export const effects: CardEffects = {
  // ■メルトロスト
  // あなたがプレイヤーアタックを受けた時、対戦相手の全てのユニットに【防御禁止】を与える。
  checkPlayerAttack: stack =>
    stack.target === stack.processing.owner && stack.processing.owner.opponent.field.length > 0,
  onPlayerAttack: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, 'メルトロスト', '敵全体に【防御禁止】を与える');
    for (const unit of owner.opponent.field)
      Effect.keyword(stack, stack.processing, unit, '防御禁止');
  },
};
