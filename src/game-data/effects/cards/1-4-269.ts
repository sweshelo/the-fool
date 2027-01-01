import { Unit } from '@/package/core/class/card';
import { Color } from '@/submodule/suit/constant/color';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-269 戴冠式
export const effects: CardEffects = {
  // ■戴冠式
  // あなたの緑属性ユニットがフィールドに出た時、それに【不屈】と【貫通】を与える。
  checkDrive: stack =>
    stack.source === stack.processing.owner &&
    stack.target instanceof Unit &&
    EffectHelper.presence(stack, stack.target) === 'present' &&
    stack.target.catalog.color === Color.GREEN,
  onDrive: async (stack: StackWithCard) => {
    if (!(stack.target instanceof Unit)) return;
    await System.show(stack, '戴冠式', '【不屈】と【貫通】を与える');
    Effect.keyword(stack, stack.processing, stack.target, '不屈');
    Effect.keyword(stack, stack.processing, stack.target, '貫通');
  },
};
