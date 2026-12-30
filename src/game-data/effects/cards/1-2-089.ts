import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-2-089 クイックターン
export const effects: CardEffects = {
  // ■クイックターン
  // あなたのユニットが戦闘した時、それをあなたの手札に戻す。
  checkBattle: stack => !!EffectHelper.battleUnits(stack),
  onBattle: async (stack: StackWithCard) => {
    const battle = EffectHelper.battleUnits(stack);
    if (!battle) return;

    await System.show(stack, 'クイックターン', '戦闘中の自ユニットを手札に戻す');
    Effect.bounce(stack, stack.processing, battle.own, 'hand');
  },
};
