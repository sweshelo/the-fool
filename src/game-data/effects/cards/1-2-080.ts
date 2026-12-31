import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-2-080 ブラックホール
export const effects: CardEffects = {
  // ■ブラックホール
  // 対戦相手のユニットがフィールドに出た時、それに7000ダメージを与える。
  checkDrive: stack =>
    stack.source === stack.processing.owner.opponent &&
    stack.target instanceof Unit &&
    EffectHelper.presence(stack, stack.target) === 'present',
  onDrive: async (stack: StackWithCard) => {
    if (!(stack.target instanceof Unit)) return;
    await System.show(stack, 'ブラックホール', '7000ダメージ');
    Effect.damage(stack, stack.processing, stack.target, 7000);
  },
};
