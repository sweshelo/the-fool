import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-065 魔装の騎士
export const effects: CardEffects = {
  // ■魔装の騎士
  // <span class="font_p">［▲3］</span>あなたのユニットがフィールドに出た時、あなたの紫ゲージが3以上の場合、それの基本BPを+2000する。あなたはカードを1枚引く。
  checkDrive: stack =>
    stack.source === stack.processing.owner &&
    (stack.processing.owner.purple ?? 0) >= 3 &&
    stack.target instanceof Unit &&
    EffectHelper.presence(stack, stack.target) === 'present',
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    if (!(stack.target instanceof Unit)) return;
    await System.show(stack, '魔装の騎士', '基本BP+2000\nカードを1枚引く');
    Effect.modifyBP(stack, stack.processing, stack.target, 2000, { isBaseBP: true });
    EffectTemplate.draw(owner, stack.core);
  },
};
