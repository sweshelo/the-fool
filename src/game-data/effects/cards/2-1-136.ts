import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-1-136 緊急措置
export const effects: CardEffects = {
  // ■緊急措置
  // 対戦相手のユニットがフィールドに出た時、それに［あなたの手札の枚数×1000］ダメージを与える。この効果でユニットを破壊した場合、対戦相手に1ライフダメージを与える。
  checkDrive: stack =>
    stack.source === stack.processing.owner.opponent &&
    stack.target instanceof Unit &&
    EffectHelper.presence(stack, stack.target) === 'present' &&
    stack.processing.owner.hand.length > 0,
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    if (!(stack.target instanceof Unit)) return;
    await System.show(
      stack,
      '緊急措置',
      '[手札枚数×1000]ダメージ\n破壊した場合は相手に1ライフダメージ'
    );
    if (Effect.damage(stack, stack.processing, stack.target, owner.hand.length * 1000)) {
      Effect.modifyLife(stack, stack.processing, owner.opponent, -1);
    }
  },
};
