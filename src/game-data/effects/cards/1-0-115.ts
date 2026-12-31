import { type Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-115 クマティーナ
export const effects: CardEffects = {
  // ■グロウアップ
  // このユニットがブロックした時、このユニットの基本BPを+1000する。
  onBlockSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    await System.show(stack, 'グロウアップ', '基本BP+1000');
    Effect.modifyBP(stack, self, self, 1000, { isBaseBP: true });
  },
};
