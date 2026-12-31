import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-065 パワーショーテージ
export const effects: CardEffects = {
  // ■パワーショーテージ
  // あなたのユニットが戦闘した時、ターン終了時まで戦闘中の相手ユニットのBPを-2000する。
  checkBattle: stack => !!EffectHelper.battleUnits(stack),
  onBattle: async (stack: StackWithCard) => {
    const battle = EffectHelper.battleUnits(stack);
    if (!battle) return;

    await System.show(stack, 'パワーショーテージ', '戦闘中の相手ユニットのBP-2000');
    Effect.modifyBP(stack, stack.processing, battle.opponent, -2000, {
      event: 'turnEnd',
      count: 1,
    });
  },
};
