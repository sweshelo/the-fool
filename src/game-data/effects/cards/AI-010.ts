import type { CardEffects, StackWithCard } from '../schema/types';
import { Effect, EffectHelper } from '..';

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

    const cards = owner.trigger.filter(card => card !== self);
    await EffectHelper.combine(stack, [
      {
        title: '千輪菊、満開',
        description: '自身以外のトリガーゾーンのカードを全て破壊',
        effect: () => cards.forEach(card => Effect.break(stack, self, card)),
      },
      {
        title: '千輪菊、満開',
        description: '敵全体に[破壊した枚数×2000]ダメージ',
        condition: owner.opponent.field.length > 0,
        effect: () =>
          owner.opponent.field.forEach(unit =>
            Effect.damage(stack, self, unit, cards.length * 2000)
          ),
      },
    ]);
  },
};
