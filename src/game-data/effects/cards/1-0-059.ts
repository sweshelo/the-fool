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
    if (!(stack.target instanceof Unit)) return;

    await System.show(stack, '疑惑のロシアンルーレット', 'ランダムでBP+[1000／3000／4000]');
    const [amount = 1000] = EffectHelper.random([1000, 3000, 4000]);
    Effect.modifyBP(stack, stack.processing, stack.target, amount, { event: 'turnEnd', count: 1 });
  },
};
