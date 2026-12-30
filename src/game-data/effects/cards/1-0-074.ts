import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';
import { battleUnits } from './shared/battle';

// 1-0-074 英雄の剣
export const effects: CardEffects = {
  // ■英雄の剣
  // あなたのユニットが戦闘した時、ターン終了時までそれのBPを+2000する。
  checkBattle: stack => !!battleUnits(stack),
  onBattle: async (stack: StackWithCard) => {
    const battle = battleUnits(stack);
    if (!battle) return;

    await System.show(stack, '英雄の剣', 'BP+2000');
    Effect.modifyBP(stack, stack.processing, battle.ally, 2000, { event: 'turnEnd', count: 1 });
  },
};
