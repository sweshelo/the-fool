import type { Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-004 クマティー
export const effects: CardEffects = {
  // ■アイアンフィスト
  // このユニットがアタックした時、ターン終了時までこのユニットのBPを2倍にする。
  onAttackSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;

    await System.show(stack, 'アイアンフィスト', 'BPを2倍');
    Effect.modifyBP(stack, self, self, self.currentBP, { event: 'turnEnd', count: 1 });
  },
};
