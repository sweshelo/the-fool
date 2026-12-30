import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-012 突進
export const effects: CardEffects = {
  // ■突進
  // あなたのユニットが戦闘した時、ターン終了時まであなたの全ての【珍獣】ユニットのBPを+3000する。
  checkBattle: stack =>
    !!EffectHelper.battleUnits(stack) &&
    stack.processing.owner.field.some(unit => unit.catalog.species?.includes('珍獣')),
  onBattle: async (stack: StackWithCard) => {
    await System.show(stack, '突進', '味方の【珍獣】ユニットのBP+3000');
    for (const unit of stack.processing.owner.field.filter(unit =>
      unit.catalog.species?.includes('珍獣')
    )) {
      Effect.modifyBP(stack, stack.processing, unit, 3000, { event: 'turnEnd', count: 1 });
    }
  },
};
