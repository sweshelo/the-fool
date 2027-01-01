import { type Unit } from '@/package/core/class/card';
import { Color } from '@/submodule/suit/constant/color';
import { PermanentEffect } from '../engine/permanent';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

const blueCount = (self: Unit) =>
  self.owner.trash.filter(card => card.catalog.color === Color.BLUE).length;

// PR-136 アキレウス
export const effects: CardEffects = {
  // ■音速走破
  // このユニットがフィールドに出た時、あなたの捨札に青属性のカードが5枚以上ある場合、このユニットに【スピードムーブ】を与える。
  // ■生命のバトン
  // あなたの捨札に青属性のカードが10枚以上ある場合、このユニットのBPを+3000する。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    if (blueCount(self) < 5) return;

    await System.show(stack, '音速走破', '【スピードムーブ】を得る');
    Effect.speedMove(stack, self);
  },

  fieldEffect: (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    PermanentEffect.mount(self, {
      targets: ['self'],
      effectCode: '生命のバトン',
      condition: () => blueCount(self) >= 10,
      effect: (_, source) => Effect.modifyBP(stack, self, self, 3000, { source }),
    });
  },
};
