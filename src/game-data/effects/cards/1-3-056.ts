import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-056 クレメンテ・アーク
export const effects: CardEffects = {
  // ■クレメンテ・アーク
  // あなたのターン開始時、すべてのユニットに【呪縛】を与える。
  checkTurnStart: stack =>
    stack.source === stack.processing.owner &&
    stack.core.players.flatMap(player => player.field).length > 0,
  onTurnStart: async (stack: StackWithCard) => {
    await System.show(stack, 'クレメンテ・アーク', '全ユニットに【呪縛】を与える');
    for (const unit of stack.core.players.flatMap(player => player.field))
      Effect.keyword(stack, stack.processing, unit, '呪縛');
  },
};
