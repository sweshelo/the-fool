import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-120 強者の風格
export const effects: CardEffects = {
  // ■強者の風格
  // あなたのユニットが戦闘した時、あなたのライフが3以下の場合、ターン終了時までそれのBPを+4000する。
  checkBattle: stack =>
    !!EffectHelper.battleUnits(stack) && stack.processing.owner.life.current <= 3,
  onBattle: async (stack: StackWithCard) => {
    const self = stack.processing;
    const battle = EffectHelper.battleUnits(stack);
    if (!battle) return;

    await System.show(stack, '強者の風格', 'BP+4000');
    Effect.modifyBP(stack, self, battle.own, 4000, { event: 'turnEnd', count: 1 });
  },
};
