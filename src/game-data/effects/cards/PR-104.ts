import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-104 連合軍盟主・袁紹
export const effects: CardEffects = {
  // ■連合軍盟主・袁紹
  // あなたのターン開始時、あなたのCPが7以上の場合、あなたのユニット全ての基本BPを+5000する。
  checkTurnStart: stack =>
    stack.source === stack.processing.owner &&
    stack.processing.owner.cp.current >= 7 &&
    stack.processing.owner.field.length > 0,
  onTurnStart: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '連合軍盟主・袁紹', '味方全体の基本BP+5000');
    for (const unit of owner.field) {
      Effect.modifyBP(stack, stack.processing, unit, 5000, { isBaseBP: true });
    }
  },
};
