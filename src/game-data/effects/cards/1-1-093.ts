import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-1-093 一騎当千の神器
export const effects: CardEffects = {
  // ■一騎当千の神器
  // あなたのユニットがフィールドに出た時、それの基本BPを+1000し、【加護】（このユニットは効果に選ばれない）を与える。
  checkDrive: stack =>
    stack.source === stack.processing.owner &&
    stack.target instanceof Unit &&
    EffectHelper.presence(stack, stack.target) === 'present',
  onDrive: async (stack: StackWithCard) => {
    const self = stack.processing;
    if (!(stack.target instanceof Unit)) return;

    await System.show(stack, '一騎当千の神器', '基本BP+1000\n【加護】を与える');
    Effect.modifyBP(stack, self, stack.target, 1000, { isBaseBP: true });
    Effect.keyword(stack, self, stack.target, '加護');
  },
};
