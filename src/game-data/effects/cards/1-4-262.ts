import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-262 デイトレーダー
export const effects: CardEffects = {
  // ■デイトレーダー
  // あなたのターン開始時、あなたのCPを+［対戦相手のレベル2以上のユニットの数×1］する。
  checkTurnStart: stack =>
    stack.source === stack.processing.owner &&
    stack.processing.owner.opponent.field.some(unit => unit.lv >= 2),
  onTurnStart: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, 'デイトレーダー', 'CP+[敵のレベル2以上のユニット数×1]');
    Effect.modifyCP(
      stack,
      stack.processing,
      owner,
      owner.opponent.field.filter(unit => unit.lv >= 2).length
    );
  },
};
