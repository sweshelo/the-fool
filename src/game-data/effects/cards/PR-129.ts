import { Effect, EffectHelper, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-129 ナギの心眼
export const effects: CardEffects = {
  // ■ナギの心眼
  // あなたのユニットが戦闘した時、それの基本BPを+1000し、【不屈】を与える。あなたはデッキからユニットカードを1枚引く。
  checkBattle: stack => !!EffectHelper.battleUnits(stack),
  onBattle: async (stack: StackWithCard) => {
    const battle = EffectHelper.battleUnits(stack);
    if (!battle) return;

    await System.show(
      stack,
      'ナギの心眼',
      '基本BP+1000\n【不屈】を与える\nユニットカードを1枚引く'
    );
    Effect.modifyBP(stack, stack.processing, battle.own, 1000, { isBaseBP: true });
    Effect.keyword(stack, stack.processing, battle.own, '不屈');
    EffectTemplate.reinforcements(stack, stack.processing.owner, {
      type: ['unit', 'advanced_unit'],
    });
  },
};
