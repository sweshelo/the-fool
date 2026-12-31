import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-1-064 タイマン
export const effects: CardEffects = {
  // ■タイマン
  // あなたのユニットが戦闘した時、ターン終了時までそれは戦闘中の相手ユニットと同じBPになる。
  checkBattle: stack => !!EffectHelper.battleUnits(stack),
  onBattle: async (stack: StackWithCard) => {
    const self = stack.processing;
    const battle = EffectHelper.battleUnits(stack);
    if (!battle) return;

    await System.show(stack, 'タイマン', '戦闘相手と同じBPにする');
    Effect.modifyBP(stack, self, battle.own, battle.opponent.currentBP - battle.own.currentBP, {
      event: 'turnEnd',
      count: 1,
    });
  },
};
