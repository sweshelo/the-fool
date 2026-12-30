import { Color } from '@/submodule/suit/constant/color';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-070 神速の居合切り
export const effects: CardEffects = {
  // ■神速の居合切り
  // あなたの緑属性ユニットが戦闘した時、戦闘している相手ユニットを破壊する。
  checkBattle: stack => {
    const battle = EffectHelper.battleUnits(stack);
    return battle && battle.own.catalog.color === Color.GREEN;
  },
  onBattle: async (stack: StackWithCard) => {
    const battle = EffectHelper.battleUnits(stack);
    if (!battle) return;

    await System.show(stack, '神速の居合切り', '戦闘中の相手ユニットを破壊');
    Effect.break(stack, stack.processing, battle.opponent);
  },
};
