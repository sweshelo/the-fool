import type { CardEffects, StackWithCard } from '../schema/types';
import { Effect, System } from '..';

// AI-010 千輪菊、満開
// ■千輪菊、満開
// あなたのターン終了時、あなたのトリガーゾーンにあるこのカード以外のカードを全て破壊する。対戦相手の全てのユニットに［この効果で破壊したカードの枚数×2000］ダメージを与える。
export const effects: CardEffects = {
  checkTurnEnd: (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    return stack.source === owner && owner.trigger.some(card => card !== self);
  },
  onTurnEnd: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    const opponent = owner.opponent;
    await System.show(stack, '千輪菊、満開', '破壊枚数×2000ダメージ');
    const cards = owner.trigger.filter(card => card !== self);
    cards.forEach(card => Effect.break(stack, self, card));
    opponent.field.forEach(unit => Effect.damage(stack, self, unit, cards.length * 2000));
  },
};
