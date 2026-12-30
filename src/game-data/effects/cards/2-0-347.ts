import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-347 熱帯夜
export const effects: CardEffects = {
  // ■熱帯夜
  // 対戦相手のターン開始時、全てのユニットに3000ダメージを与える。
  checkTurnStart: stack =>
    stack.source === stack.processing.owner.opponent &&
    stack.core.players.flatMap(player => player.field).length > 0,
  onTurnStart: async (stack: StackWithCard) => {
    await System.show(stack, '熱帯夜', '全ユニットに3000ダメージ');
    for (const unit of stack.core.players.flatMap(player => player.field))
      Effect.damage(stack, stack.processing, unit, 3000);
  },
};
