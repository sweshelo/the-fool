import { EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

export const effects: CardEffects = {
  checkDrive: stack => {
    const opponent = stack.processing.owner.opponent;
    return stack.source.id === opponent.id && opponent.field.length >= 4;
  },
  onDrive: async (stack: StackWithCard) => {
    await System.show(stack, '生誕祭', 'カードを2枚引く');
    EffectTemplate.draw(stack.processing.owner, stack.core);
    EffectTemplate.draw(stack.processing.owner, stack.core);
  },
};
