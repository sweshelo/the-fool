import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-2-145 阿鼻叫喚
export const effects: CardEffects = {
  // ■阿鼻叫喚
  // あなたのユニットが戦闘した時、戦闘中の相手ユニットがレベル2以上だった場合、それを破壊する。
  checkBattle: stack => {
    const battle = EffectHelper.battleUnits(stack);
    return battle && battle.opponent.lv >= 2;
  },
  onBattle: async (stack: StackWithCard) => {
    const battle = EffectHelper.battleUnits(stack);
    if (!battle) return;

    await System.show(stack, '阿鼻叫喚', '戦闘中の相手ユニットを破壊');
    Effect.break(stack, stack.processing, battle.opponent);
  },
};
