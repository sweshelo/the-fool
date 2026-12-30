import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-122 呪われた財宝
export const effects: CardEffects = {
  // ■呪われた財宝
  // 対戦相手のターン終了時、あなたのフィールドにユニットが0体以下の場合、対戦相手の全てのユニットに【呪縛】を与える。
  checkTurnEnd: stack => {
    const owner = stack.processing.owner;
    return (
      stack.source.id === owner.opponent.id &&
      owner.field.length === 0 &&
      owner.opponent.field.length > 0
    );
  },
  onTurnEnd: async (stack: StackWithCard) => {
    await System.show(stack, '呪われた財宝', '敵全体に【呪縛】を付与');
    for (const unit of stack.processing.owner.opponent.field) {
      Effect.keyword(stack, stack.processing, unit, '呪縛');
    }
  },
};
