import { Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import { PermanentEffect } from '../engine/permanent';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-1-018 コッコとロイド
export const effects: CardEffects = {
  // ■サポーター／珍獣
  // あなたの【珍獣】ユニットのBPを+［あなたのフィールドの【珍獣】×1000］する。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    await System.show(stack, 'サポーター／珍獣', '味方の【珍獣】のBP+[味方の【珍獣】×1000]');
  },

  fieldEffect: stack => {
    const self = stack.processing;
    PermanentEffect.mount(self, {
      targets: ['owns'],
      effectCode: 'サポーター／珍獣',
      condition: unit => unit.catalog.species?.includes('珍獣'),
      effect: (unit, source) => {
        if (unit instanceof Unit)
          Effect.dynamicBP(
            stack,
            self,
            unit,
            target =>
              target.owner.field.filter(ally => ally.catalog.species?.includes('珍獣')).length *
              1000,
            { source }
          );
      },
    });
  },
};
