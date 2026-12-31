import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-062 自然の摂理
export const effects: CardEffects = {
  // ■自然の摂理
  // あなたのユニットがフィールドに出た時、それの基本BPを+1000し、【セレクトハック】を与える。
  checkDrive: stack =>
    stack.source === stack.processing.owner &&
    EffectHelper.presence(stack, stack.target) === 'present',
  onDrive: async (stack: StackWithCard) => {
    const self = stack.processing;
    if (!(stack.target instanceof Unit)) return;

    await System.show(stack, '自然の摂理', '基本BP+1000\n【セレクトハック】を付与');
    Effect.modifyBP(stack, self, stack.target, 1000, { isBaseBP: true });
    Effect.keyword(stack, self, stack.target, 'セレクトハック');
  },
};
