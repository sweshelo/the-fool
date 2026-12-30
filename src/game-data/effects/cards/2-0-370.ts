import { Unit } from '@/package/core/class/card';
import { Color } from '@/submodule/suit/constant/color';
import { Effect, EffectHelper, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-370 暗黒世界の瘴気
export const effects: CardEffects = {
  // ■暗黒世界の瘴気
  // <span class="font_p">［▲3］</span>あなたの紫属性ユニットがフィールドに出た時、あなたの紫ゲージが3以上の場合、それに【加護】を与える。あなたはカードを1枚引く。
  checkDrive: stack =>
    stack.source === stack.processing.owner &&
    (stack.processing.owner.purple ?? 0) >= 3 &&
    stack.target instanceof Unit &&
    EffectHelper.presence(stack, stack.target) === 'present' &&
    stack.target.catalog.color === Color.PURPLE,
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    if (!(stack.target instanceof Unit)) return;
    await System.show(stack, '暗黒世界の瘴気', '【加護】を与える\nカードを1枚引く');
    Effect.keyword(stack, stack.processing, stack.target, '加護');
    EffectTemplate.draw(owner, stack.core);
  },
};
