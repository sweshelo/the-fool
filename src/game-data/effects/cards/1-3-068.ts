import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-068 原子収束砲
export const effects: CardEffects = {
  // ■原子収束砲
  // あなたのユニットがフィールドに出た時、対戦相手の全てのユニットの基本BPを-2000する。あなたのCPを+2する。
  checkDrive: stack => stack.source === stack.processing.owner,
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '原子収束砲', '敵全体の基本BP-2000\nCP+2');
    for (const unit of owner.opponent.field) {
      Effect.modifyBP(stack, stack.processing, unit, -2000, { isBaseBP: true });
    }
    Effect.modifyCP(stack, stack.processing, owner, 2);
  },
};
