import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-072 停滞の楽園
export const effects: CardEffects = {
  // ■停滞の楽園
  // 対戦相手のターン開始時、あなたのライフが4以上の場合、お互いのライフを+1する。
  // 対戦相手のターン開始時、あなたのライフが3以下の場合、あなたのライフを+1する。
  // （ライフは9以上にはならない）
  checkTurnStart: stack =>
    stack.source === stack.processing.owner.opponent &&
    (stack.processing.owner.life.current < stack.processing.owner.life.max ||
      stack.processing.owner.opponent.life.current < stack.processing.owner.opponent.life.max),
  onTurnStart: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    if (owner.life.current >= 4) {
      await System.show(stack, '停滞の楽園', 'お互いのライフ+1');
      Effect.modifyLife(stack, stack.processing, owner, 1);
      Effect.modifyLife(stack, stack.processing, owner.opponent, 1);
    } else {
      await System.show(stack, '停滞の楽園', 'ライフ+1');
      Effect.modifyLife(stack, stack.processing, owner, 1);
    }
  },
};
