import { Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';
import { Color } from '@/submodule/suit/constant/color';
import { PermanentEffect } from '../engine/permanent';

export const effects: CardEffects = {
  async onDriveSelf(stack: StackWithCard<Unit>) {
    await System.show(stack, 'サポーター／紫', '味方の紫属性ユニットのBP+1000');
  },
  fieldEffect(stack) {
    PermanentEffect.mount(stack.processing, {
      targets: ['owns'],
      effectCode: 'サポーター／紫',
      condition: unit => unit.catalog.color === Color.PURPLE,
      effect: (unit, source) => {
        if (unit instanceof Unit) Effect.modifyBP(stack, stack.processing, unit, 1000, { source });
      },
    });
  },
  async onTurnEnd(stack: StackWithCard<Unit>) {
    const self = stack.processing;
    const owner = self.owner;
    if (stack.source.id !== owner.id || (owner.purple ?? 0) > 2) return;
    await System.show(stack, '風華の施し', '紫ゲージ+1');
    await Effect.modifyPurple(stack, self, owner, 1);
  },
};
