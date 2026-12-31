import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-053 ロデオドライヴ
export const effects: CardEffects = {
  // ■ロデオドライヴ
  // あなたのユニットがアタックした後、ターン終了時までそれのBPを+3000する。
  checkAttack: stack =>
    stack.source === stack.processing.owner &&
    stack.target instanceof Unit &&
    EffectHelper.presence(stack, stack.target) === 'present',
  onAttack: async (stack: StackWithCard) => {
    if (!(stack.target instanceof Unit)) return;

    await System.show(stack, 'ロデオドライヴ', 'BP+3000');
    Effect.modifyBP(stack, stack.processing, stack.target, 3000, { event: 'turnEnd', count: 1 });
  },
};
