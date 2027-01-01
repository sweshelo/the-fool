import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-2-142 光の福音
export const effects: CardEffects = {
  // ■光の福音
  // あなたのユニットがフィールドに出た時、そのユニットに【次元干渉／コスト3】(コスト3以上のユニットにブロックされない)を与える。
  checkDrive: stack =>
    stack.source === stack.processing.owner &&
    stack.target instanceof Unit &&
    EffectHelper.presence(stack, stack.target) === 'present',
  onDrive: async (stack: StackWithCard) => {
    if (!(stack.target instanceof Unit)) return;
    await System.show(stack, '光の福音', '【次元干渉／コスト3】を与える');
    Effect.keyword(stack, stack.processing, stack.target, '次元干渉', { cost: 3 });
  },
};
