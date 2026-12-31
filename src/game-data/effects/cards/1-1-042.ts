import { Unit } from '@/package/core/class/card';
import { Color } from '@/submodule/suit/constant/color';
import { PermanentEffect } from '../engine/permanent';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-1-042 チアデビル
export const effects: CardEffects = {
  // ■サポーター／赤
  // あなたの赤属性ユニットのBPを+1000する。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    await System.show(stack, 'サポーター／赤', '味方の赤属性ユニットのBP+1000');
  },

  fieldEffect: stack => {
    const self = stack.processing;
    PermanentEffect.mount(self, {
      targets: ['owns'],
      effectCode: 'サポーター／赤',
      condition: unit => unit.catalog.color === Color.RED,
      effect: (unit, source) => {
        if (unit instanceof Unit) Effect.modifyBP(stack, self, unit, 1000, { source });
      },
    });
  },
};
