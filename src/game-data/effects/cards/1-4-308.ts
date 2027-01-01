import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

export const effects: CardEffects = {
  onTurnStart: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    if (
      stack.source.id !== self.owner.id ||
      stack.core.round % 2 !== 0 ||
      !stack.core.players.some(player =>
        player.field.some(unit => unit.id !== self.id && unit.active)
      )
    )
      return;

    await System.show(stack, '阿修羅豪衝波', '自身以外の全てのユニットの行動権を消費');
    EffectHelper.exceptSelf(stack.core, self, unit => Effect.activate(stack, self, unit, false));
  },
};
