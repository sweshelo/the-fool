import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-098 大自然の仲間達
export const effects: CardEffects = {
  // ■大自然の仲間達
  // あなたのユニットがフィールドに出た時、このカードのレベルによって以下の効果が発動する。
  // 【レベル1～2】あなたの全てのユニットの基本BPを+［あなたのデッキ枚数×100］する。
  // 【レベル3】あなたの全てのユニットの基本BPを+［あなたのデッキ枚数×200］する。
  checkDrive: stack =>
    stack.source === stack.processing.owner && stack.processing.owner.deck.length > 0,
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    switch (stack.processing.lv) {
      case 1:
      case 2:
        await System.show(stack, '大自然の仲間達', '味方全体の基本BP+[デッキ枚数×100]');
        for (const unit of owner.field) {
          Effect.modifyBP(stack, stack.processing, unit, owner.deck.length * 100, {
            isBaseBP: true,
          });
        }
        break;
      case 3:
        await System.show(stack, '大自然の仲間達', '味方全体の基本BP+[デッキ枚数×200]');
        for (const unit of owner.field) {
          Effect.modifyBP(stack, stack.processing, unit, owner.deck.length * 200, {
            isBaseBP: true,
          });
        }
        break;
    }
  },
};
