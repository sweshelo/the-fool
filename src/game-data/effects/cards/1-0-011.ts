import { type Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-011 ベヒーモスドラゴン
export const effects: CardEffects = {
  // ■巨躯の鳴動
  // このユニットがアタックした時、ターン終了時までこのユニットのBPを+［あなたの捨札の数×500］する。
  onAttackSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (!owner.trash.length) return;

    await System.show(stack, '巨躯の鳴動', 'BP+[捨札の数×500]');
    Effect.modifyBP(stack, self, self, owner.trash.length * 500, { event: 'turnEnd', count: 1 });
  },
};
