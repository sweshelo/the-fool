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
    await System.show(stack, 'デッドヒート', '1ライフダメージ');
    Effect.modifyLife(stack, stack.processing, stack.processing.owner.opponent, -1);
  },
};
