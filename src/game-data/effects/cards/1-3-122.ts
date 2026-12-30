import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

export const effects: CardEffects = {
  checkTurnEnd: stack => {
    const owner = stack.processing.owner;
    return (
      stack.source.id === owner.opponent.id &&
      owner.field.length === 0 &&
      owner.opponent.field.length > 0
    );
  },
  onTurnEnd: async (stack: StackWithCard) => {
    await System.show(stack, '呪われた財宝', '敵全体に【呪縛】を付与');
    for (const unit of stack.processing.owner.opponent.field) {
      Effect.keyword(stack, stack.processing, unit, '呪縛');
    }
  },
};
