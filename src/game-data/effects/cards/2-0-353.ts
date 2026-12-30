import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-353 神の圧力
export const effects: CardEffects = {
  // ■神の圧力
  // あなたのターン開始時、全てのユニットを消滅させる。
  checkTurnStart: stack =>
    stack.source === stack.processing.owner &&
    stack.core.players.flatMap(player => player.field).length > 0,
  onTurnStart: async (stack: StackWithCard) => {
    await System.show(stack, '神の圧力', '全ユニットを消滅');
    for (const unit of stack.core.players.flatMap(player => player.field))
      Effect.delete(stack, stack.processing, unit);
  },
};
