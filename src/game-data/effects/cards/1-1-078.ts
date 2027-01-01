import { Unit } from '@/package/core/class/card';
import { Color } from '@/submodule/suit/constant/color';
import { PermanentEffect } from '../engine/permanent';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-1-078 アメノウズメ
export const effects: CardEffects = {
  // ■サポーター／黄
  // あなたの黄属性ユニットのBPを+1000する。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    await System.show(stack, 'サポーター／黄', '味方の黄属性ユニットのBP+1000');
  },

  fieldEffect: stack => {
    const self = stack.processing;
    PermanentEffect.mount(self, {
      targets: ['owns'],
      effectCode: 'サポーター／黄',
      condition: unit => unit.catalog.color === Color.YELLOW,
      effect: (unit, source) => {
        if (unit instanceof Unit) Effect.modifyBP(stack, self, unit, 1000, { source });
      },
    });
  },
};
