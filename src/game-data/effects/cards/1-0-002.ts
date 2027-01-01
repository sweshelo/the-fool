import { type Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-002 ソードファイター
export const effects: CardEffects = {
  // ■アタッカー
  // このユニットがアタックした時、ターン終了時までこのユニットのBPを+2000する。
  onAttackSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    await System.show(stack, 'アタッカー', 'BP+2000');
    Effect.modifyBP(stack, self, self, 2000, { event: 'turnEnd', count: 1 });
  },
};
