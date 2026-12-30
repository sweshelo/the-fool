import type { Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import { PermanentEffect } from '../engine/permanent';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-2-022 アメノタヂカラオ
export const effects: CardEffects = {
  // ■巨大なる剛神
  // このユニットのBPは対戦相手の行動権消費状態のユニット1体につき+3000される。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    await System.show(stack, '巨大なる剛神', 'BP+[敵の行動済ユニット×3000]');
  },

  fieldEffect: stack => {
    const self = stack.processing;
    PermanentEffect.mount(self, {
      targets: ['self'],
      effectCode: '巨大なる剛神',
      effect: (_, source) =>
        Effect.dynamicBP(
          stack,
          self,
          self,
          target => target.owner.opponent.field.filter(unit => !unit.active).length * 3000,
          { source }
        ),
    });
  },
};
