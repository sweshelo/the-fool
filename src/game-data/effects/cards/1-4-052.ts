import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-052 巨獣の威嚇
export const effects: CardEffects = {
  // ■巨獣の威嚇
  // あなたのユニットがアタックした時、ターン終了時までそれのBPを+5000する。
  checkAttack: stack =>
    stack.source === stack.processing.owner &&
    stack.target instanceof Unit &&
    EffectHelper.presence(stack, stack.target) === 'present',
  onAttack: async (stack: StackWithCard) => {
    if (!(stack.target instanceof Unit)) return;
    await System.show(stack, '巨獣の威嚇', 'BP+5000');
    Effect.modifyBP(stack, stack.processing, stack.target, 5000, { event: 'turnEnd', count: 1 });
  },
};
