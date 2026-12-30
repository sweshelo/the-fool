import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-2-149 サマー・バケーション
export const effects: CardEffects = {
  // ■サマー・バケーション
  // あなたのターン開始時、あなたの全てのユニットの基本BPを+4000し、行動権を消費する。
  checkTurnStart: stack =>
    stack.source === stack.processing.owner && stack.processing.owner.field.length > 0,
  onTurnStart: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, 'サマー・バケーション', '味方全体の基本BP+4000\n行動権を消費');
    for (const unit of owner.field) {
      Effect.modifyBP(stack, stack.processing, unit, 4000, { isBaseBP: true });
      Effect.activate(stack, stack.processing, unit, false);
    }
  },
};
