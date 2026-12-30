import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

export const effects: CardEffects = {
  checkPlayerAttack: stack => stack.target?.id === stack.processing.owner.id,
  onPlayerAttack: async (stack: StackWithCard) => {
    await System.show(stack, '反撃の狼煙', 'CP+4');
    Effect.modifyCP(stack, stack.processing, stack.processing.owner, 4);
  },
};
