import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import { GREEN_COMBO } from '../engine/helper/combo';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-020 パンダティーナ
export const effects: CardEffects = {
  // ■連撃・勇気りんりん
  // このユニットがフィールドに出た時、このターンにあなたがこのユニット以外のコスト1以上の緑属性のカードを使用している場合、このユニットの基本BPを+3000する。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    if (!EffectHelper.combo(stack.core, self, GREEN_COMBO(1))) return;
    await System.show(stack, '連撃・勇気りんりん', '基本BP+3000');
    Effect.modifyBP(stack, self, self, 3000, { isBaseBP: true });
  },
};
