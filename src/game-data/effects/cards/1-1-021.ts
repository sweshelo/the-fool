import { Unit } from '@/package/core/class/card';
import { Color } from '@/submodule/suit/constant/color';
import { PermanentEffect } from '../engine/permanent';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-1-021 アントワネット
export const effects: CardEffects = {
  // ■サポーター／緑
  // あなたの緑属性ユニットのBPを+1000する。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    await System.show(stack, 'サポーター／緑', '味方の緑属性ユニットのBP+1000');
  },

  fieldEffect: stack => {
    const self = stack.processing;
    PermanentEffect.mount(self, {
      targets: ['owns'],
      effectCode: 'サポーター／緑',
      condition: unit => unit.catalog.color === Color.GREEN,
      effect: (unit, source) => {
        if (unit instanceof Unit) Effect.modifyBP(stack, self, unit, 1000, { source });
      },
    });
  },
};
