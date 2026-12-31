import { type Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-113 ポメの富士
export const effects: CardEffects = {
  // ■大金星
  // このユニットが戦闘した時、戦闘中の相手ユニットよりこのユニットのBPが低い場合、ターン終了までこのユニットのBPを+5000する。
  onBattleSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const battle = EffectHelper.battleUnits(stack);
    if (!battle || self.currentBP >= battle.opponent.currentBP) return;

    await System.show(stack, '大金星', 'BP+5000');
    Effect.modifyBP(stack, self, self, 5000, { event: 'turnEnd', count: 1 });
  },
};
