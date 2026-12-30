import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-120 デッドヒート
export const effects: CardEffects = {
  // ■デッドヒート
  // あなたのユニットが戦闘した時、そのユニットが戦闘中の相手ユニットとBPが同じ場合、対戦相手に1ライフダメージを与える。
  checkBattle: stack => {
    const battle = EffectHelper.battleUnits(stack);
    return battle && battle.own.currentBP === battle.opponent.currentBP;
  },
  onBattle: async (stack: StackWithCard) => {
    const battle = EffectHelper.battleUnits(stack);
    if (!battle) return;

    await System.show(stack, 'デッドヒート', '対戦相手に1ライフダメージ');
    Effect.modifyLife(stack, stack.processing, battle.opponent.owner, -1);
  },
};
