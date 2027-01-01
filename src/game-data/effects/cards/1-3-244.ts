import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-244 実りの収穫
export const effects: CardEffects = {
  // ■実りの収穫
  // 対戦相手のユニットがフィールドに出た時、対戦相手のフィールドにユニットが2体以上いる場合、全てのユニットの基本BPを+2000する。
  checkDrive: stack =>
    stack.source === stack.processing.owner.opponent &&
    stack.processing.owner.opponent.field.length >= 2,
  onDrive: async (stack: StackWithCard) => {
    await System.show(stack, '実りの収穫', '全ユニットの基本BP+2000');
    for (const unit of stack.core.players.flatMap(player => player.field)) {
      Effect.modifyBP(stack, stack.processing, unit, 2000, { isBaseBP: true });
    }
  },
};
