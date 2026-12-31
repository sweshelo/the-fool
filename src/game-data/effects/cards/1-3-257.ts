import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-257 静寂の湖
export const effects: CardEffects = {
  // ■静寂の湖
  // ユニットがフィールドに出た時、フィールドにユニットが9体以上いる場合、全てのユニットをお互いのプレイヤーの手札に戻す。
  checkDrive: stack => stack.core.players.flatMap(player => player.field).length >= 9,
  onDrive: async (stack: StackWithCard) => {
    await System.show(stack, '静寂の湖', '全ユニットを手札に戻す');
    for (const unit of stack.core.players.flatMap(player => player.field))
      Effect.bounce(stack, stack.processing, unit, 'hand');
  },
};
