import { Unit } from '@/package/core/class/card';
import { Color } from '@/submodule/suit/constant/color';
import { Effect, System } from '..';
import { PermanentEffect } from '../engine/permanent';
import type { CardEffects, StackWithCard } from '../schema/types';

function isOutnumbered({ owner }: Unit) {
  return owner.opponent.field.length > owner.field.length;
}

// 1-3-029 フープフェアリー
export const effects: CardEffects = {
  // ■ニンフの花冠
  // 対戦相手のフィールドにいるユニット数があなたのフィールドにいるユニット数より多い場合、以下の効果が発動する。
  // このユニットがフィールドに出た時、あなたのCPを+2する。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    if (!isOutnumbered(self)) return;

    await System.show(stack, 'ニンフの花冠', 'CP+2\n味方の緑属性ユニットのBP+3000');
    Effect.modifyCP(stack, self, self.owner, 2);
  },

  // あなたの緑属性ユニットのBPを+3000する。
  fieldEffect: stack => {
    const self = stack.processing;
    const active = isOutnumbered(self);
    PermanentEffect.mount(self, {
      targets: ['owns'],
      effectCode: 'ニンフの花冠',
      condition: unit => active && unit.catalog.color === Color.GREEN,
      effect: (unit, source) => {
        if (unit instanceof Unit) Effect.modifyBP(stack, self, unit, 3000, { source });
      },
    });
  },
};
