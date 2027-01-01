import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-056 小さな木の実
export const effects: CardEffects = {
  // ■小さな木の実
  // あなたのユニットが戦闘した時、戦闘相手のコストが4以下ならば、ターン終了時までそれは戦闘中の相手ユニットと同じBPになる。
  checkBattle: stack => {
    const battle = EffectHelper.battleUnits(stack);
    return battle && battle.opponent.catalog.cost <= 4;
  },
  onBattle: async (stack: StackWithCard) => {
    const battle = EffectHelper.battleUnits(stack);
    if (!battle) return;

    await System.show(stack, '小さな木の実', '戦闘中の相手ユニットと同じBPになる');
    Effect.modifyBP(
      stack,
      stack.processing,
      battle.own,
      battle.opponent.currentBP - battle.own.currentBP,
      { event: 'turnEnd', count: 1 }
    );
  },
};
