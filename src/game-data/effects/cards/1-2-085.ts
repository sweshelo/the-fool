import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-2-085 ヘブン・ガイド
export const effects: CardEffects = {
  // ■ヘブン・ガイド
  // 対戦相手のユニットがフィールドに出た時、対戦相手のフィールドにユニットが4体以上いる場合、対戦相手の全てのユニットの行動権を消費する。
  checkDrive: stack =>
    stack.source === stack.processing.owner.opponent &&
    stack.processing.owner.opponent.field.length >= 4,
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, 'ヘブン・ガイド', '敵全体の行動権を消費');
    for (const unit of owner.opponent.field) Effect.activate(stack, stack.processing, unit, false);
  },
};
