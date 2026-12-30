import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-067 サバイバルプログラム
export const effects: CardEffects = {
  // ■サバイバルプログラム
  // あなたのユニットが戦闘した時、そのユニットが戦闘中の相手ユニットとBPが同じ場合、戦闘中の相手ユニットの基本BPを-5000する。
  checkBattle: stack => {
    const battle = EffectHelper.battleUnits(stack);
    return battle && battle.own.currentBP === battle.opponent.currentBP;
  },
  onBattle: async (stack: StackWithCard) => {
    const battle = EffectHelper.battleUnits(stack);
    if (!battle) return;

    await System.show(stack, 'サバイバルプログラム', '戦闘中の相手ユニットの基本BP-5000');
    Effect.modifyBP(stack, stack.processing, battle.opponent, -5000, { isBaseBP: true });
  },
};
