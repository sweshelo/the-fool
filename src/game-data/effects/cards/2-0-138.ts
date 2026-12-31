import { Effect, EffectHelper, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-138 勇者の精神
export const effects: CardEffects = {
  // ■勇者の精神
  // あなたのユニットが戦闘した時、ターン終了時までそれのBPを+2000し、あなたはカードを1枚引く。
  checkBattle: stack => !!EffectHelper.battleUnits(stack),
  onBattle: async (stack: StackWithCard) => {
    const battle = EffectHelper.battleUnits(stack);
    if (!battle) return;

    await System.show(stack, '勇者の精神', 'BP+2000\nカードを1枚引く');
    Effect.modifyBP(stack, stack.processing, battle.own, 2000, { event: 'turnEnd', count: 1 });
    EffectTemplate.draw(stack.processing.owner, stack.core);
  },
};
