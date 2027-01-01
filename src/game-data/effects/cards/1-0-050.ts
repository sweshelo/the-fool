import { type Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-050 鬼ブル
export const effects: CardEffects = {
  // ■無条件移動
  // このユニットがアタックした時、このユニットの基本BPを+1000する。
  onAttackSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    await System.show(stack, '無条件移動', '基本BP+1000');
    Effect.modifyBP(stack, self, self, 1000, { isBaseBP: true });
  },
};
