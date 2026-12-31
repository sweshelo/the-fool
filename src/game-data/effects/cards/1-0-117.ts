import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-117 コンビネーションアタック
export const effects: CardEffects = {
  // ■コンビネーションアタック
  // あなたのユニットがアタックした後、あなたのフィールドに2体以上ユニットがいる場合、ターン終了時までそれのBPを+4000する。
  checkAttack: stack => {
    const owner = stack.processing.owner;
    return (
      stack.source === owner &&
      stack.target instanceof Unit &&
      EffectHelper.presence(stack, stack.target) === 'present' &&
      owner.field.length >= 2
    );
  },
  onAttack: async (stack: StackWithCard) => {
    const self = stack.processing;
    if (!(stack.target instanceof Unit)) return;

    await System.show(stack, 'コンビネーションアタック', 'BP+4000');
    Effect.modifyBP(stack, self, stack.target, 4000, { event: 'turnEnd', count: 1 });
  },
};
