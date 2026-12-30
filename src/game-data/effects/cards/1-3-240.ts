import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-240 方向性の違い
export const effects: CardEffects = {
  // ■方向性の違い
  // あなたのユニットがフィールドに出た時、対戦相手のフィールドにユニットが3体以上いる場合、対戦相手の全てのユニットの基本BPを-1000する。
  checkDrive: stack =>
    stack.source === stack.processing.owner && stack.processing.owner.opponent.field.length >= 3,
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '方向性の違い', '敵全体の基本BP-1000');
    for (const unit of owner.opponent.field) {
      Effect.modifyBP(stack, stack.processing, unit, -1000, { isBaseBP: true });
    }
  },
};
