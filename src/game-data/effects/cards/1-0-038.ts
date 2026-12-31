import { type Unit } from '@/package/core/class/card';
import { Color } from '@/submodule/suit/constant/color';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-038 メガジョー
export const effects: CardEffects = {
  // ■飽食の狩人
  // このユニットがフィールドに出た時、あなたのフィールドに赤・黄・青・緑属性のユニットがいる場合、このユニットの基本BPを+4000する。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (
      ![Color.RED, Color.YELLOW, Color.BLUE, Color.GREEN].every(color =>
        owner.field.some(unit => unit.catalog.color === color && !unit.leaving)
      )
    )
      return;

    await System.show(stack, '飽食の狩人', '基本BP+4000');
    Effect.modifyBP(stack, self, self, 4000, { isBaseBP: true });
  },
};
