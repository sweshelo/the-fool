import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-043 対空ミサイル
export const effects: CardEffects = {
  // ■対空ミサイル
  // あなたがプレイヤーアタックを受けた時、対戦相手の全ての「ブロックされない」または【次元干渉】の効果を発動しているユニットを破壊する。
  checkPlayerAttack: stack =>
    stack.target === stack.processing.owner &&
    stack.processing.owner.opponent.field.some(unit => unit.hasKeyword('次元干渉')),
  onPlayerAttack: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '対空ミサイル', '【次元干渉】を持つ敵全体を破壊');
    for (const unit of owner.opponent.field.filter(unit => unit.hasKeyword('次元干渉')))
      Effect.break(stack, stack.processing, unit);
  },
};
