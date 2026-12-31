import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-033 巨人の鉄槌
export const effects: CardEffects = {
  // ■巨人の鉄槌
  // あなたのユニットが戦闘した時、それが【巨人】ユニットだった場合、ターン終了時までそれのBPを2倍にする。
  checkBattle: stack => {
    const battle = EffectHelper.battleUnits(stack);
    return battle && battle.own.catalog.species?.includes('巨人');
  },
  onBattle: async (stack: StackWithCard) => {
    const battle = EffectHelper.battleUnits(stack);
    if (!battle) return;

    await System.show(stack, '巨人の鉄槌', 'BPを2倍');
    Effect.modifyBP(stack, stack.processing, battle.own, battle.own.currentBP, {
      event: 'turnEnd',
      count: 1,
    });
  },
};
