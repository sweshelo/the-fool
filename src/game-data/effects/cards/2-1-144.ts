import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-1-144 ブービートラップ
export const effects: CardEffects = {
  // ■ブービートラップ
  // 対戦相手のユニットがアタックした時、対戦相手のフィールドにユニットが3体以上いる場合、対戦相手の全てのユニットの基本BPを-2000する。
  checkAttack: stack =>
    stack.source === stack.processing.owner.opponent &&
    stack.processing.owner.opponent.field.length >= 3,
  onAttack: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, 'ブービートラップ', '敵全体の基本BP-2000');
    for (const unit of owner.opponent.field) {
      Effect.modifyBP(stack, stack.processing, unit, -2000, { isBaseBP: true });
    }
  },
};
