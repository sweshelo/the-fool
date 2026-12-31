import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-059 疑惑のロシアンルーレット
export const effects: CardEffects = {
  // ■疑惑のロシアンルーレット
  // あなたのユニットがアタックした後、ターン終了時までそれのBPをランダムで+［1000／3000／4000］する。
  checkAttack: stack =>
    stack.source === stack.processing.owner &&
    stack.target instanceof Unit &&
    EffectHelper.presence(stack, stack.target) === 'present',
  onAttack: async (stack: StackWithCard) => {
    const self = stack.processing;
    if (!(stack.target instanceof Unit)) return;

    await System.show(stack, '疑惑のロシアンルーレット', 'BP+1000／3000／4000のいずれか');
    const [amount = 1000] = EffectHelper.random([1000, 3000, 4000]);
    Effect.modifyBP(stack, self, stack.target, amount, { event: 'turnEnd', count: 1 });
  },
};
