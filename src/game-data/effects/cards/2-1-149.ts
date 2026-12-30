import { Unit } from '@/package/core/class/card';
import { Color } from '@/submodule/suit/constant/color';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-1-149 紫黒の追跡者
export const effects: CardEffects = {
  // ■紫黒の追跡者
  // <span class="font_p">［▲1］</span>あなたの紫属性ユニットがフィールドに出た時、あなたの紫ゲージが1以上の場合、それに【スピードムーブ】を与える。あなたの紫ゲージを-1する。
  checkDrive: stack =>
    stack.source === stack.processing.owner &&
    (stack.processing.owner.purple ?? 0) >= 1 &&
    stack.target instanceof Unit &&
    EffectHelper.presence(stack, stack.target) === 'present' &&
    stack.target.catalog.color === Color.PURPLE,
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    if (!(stack.target instanceof Unit)) return;
    await System.show(stack, '紫黒の追跡者', '【スピードムーブ】を与える\n紫ゲージ-1');
    Effect.speedMove(stack, stack.target);
    await Effect.modifyPurple(stack, stack.processing, owner, -1);
  },
};
