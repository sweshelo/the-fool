import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-139 ハンティング・アイ
export const effects: CardEffects = {
  // ■ハンティング・アイ
  // あなたのユニットがフィールドに出た時、それに【貫通】（このユニットの攻撃は対戦相手のユニットを貫通して対戦相手にライフダメージを与える）を与える。
  checkDrive: stack =>
    stack.source === stack.processing.owner &&
    stack.target instanceof Unit &&
    EffectHelper.presence(stack, stack.target) === 'present',
  onDrive: async (stack: StackWithCard) => {
    const self = stack.processing;
    if (!(stack.target instanceof Unit)) return;

    await System.show(stack, 'ハンティング・アイ', '【貫通】を与える');
    Effect.keyword(stack, self, stack.target, '貫通');
  },
};
