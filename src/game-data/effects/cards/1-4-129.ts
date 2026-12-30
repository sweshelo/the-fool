import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-129 盛者必衰
export const effects: CardEffects = {
  // ■盛者必衰
  // あなたのユニットが戦闘した時、戦闘中の相手ユニットのBPが8000以上の場合、ターン終了時まで戦闘中の相手ユニットのBPを-7000する。
  checkBattle: stack => {
    const battle = EffectHelper.battleUnits(stack);
    return battle && battle.opponent.currentBP >= 8000;
  },
  onBattle: async (stack: StackWithCard) => {
    const battle = EffectHelper.battleUnits(stack);
    if (!battle) return;

    await System.show(stack, '盛者必衰', '戦闘中の相手ユニットのBP-7000');
    Effect.modifyBP(stack, stack.processing, battle.opponent, -7000, {
      event: 'turnEnd',
      count: 1,
    });
  },
};
