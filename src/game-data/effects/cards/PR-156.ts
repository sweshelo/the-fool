import { Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

export const effects: CardEffects = {
  // ■リメイク
  // あなたのユニットが戦闘によって破壊された時、あなたのフィールドのユニットが4体以下の場合、破壊されたユニットをあなたのフィールドに【複製】する。
  checkBreak: (stack: StackWithCard): boolean => {
    const owner = stack.processing.owner;
    return (
      stack.option?.type === 'break' &&
      stack.option.cause === 'battle' &&
      stack.target instanceof Unit &&
      stack.target.owner.id === owner.id &&
      owner.field.length <= 4
    );
  },

  onBreak: async (stack: StackWithCard): Promise<void> => {
    const target = stack.target;
    if (!(target instanceof Unit)) return;
    await System.show(stack, 'リメイク', '破壊されたユニットを【複製】');
    await Effect.clone(stack, stack.processing, target, stack.processing.owner);
  },
};
