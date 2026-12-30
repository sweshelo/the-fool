import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-048 新センターポジション
export const effects: CardEffects = {
  // ■新センターポジション
  // あなたのユニットがフィールドに出た時、あなたのフィールドにユニットが5体以上いる場合、あなたの全てのユニットの基本BPを+3000する。
  checkDrive: stack =>
    stack.source === stack.processing.owner && stack.processing.owner.field.length >= 5,
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '新センターポジション', '味方全体の基本BP+3000');
    for (const unit of owner.field) {
      Effect.modifyBP(stack, stack.processing, unit, 3000, { isBaseBP: true });
    }
  },
};
