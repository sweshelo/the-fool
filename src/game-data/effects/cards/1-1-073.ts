import type { Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-1-073 ＩＺＯ
export const effects: CardEffects = {
  // ■人斬りの刀
  // このユニットがアタックした時、ターン終了時までこのユニットのBPを+［あなたの捨札の【侍】の数×2000］する。
  onAttackSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const count = self.owner.trash.filter(card => card.catalog.species?.includes('侍')).length;
    if (!count) return;

    await System.show(stack, '人斬りの刀', 'BP+[捨札の【侍】×2000]');
    Effect.modifyBP(stack, self, self, count * 2000, { event: 'turnEnd', count: 1 });
  },
};
