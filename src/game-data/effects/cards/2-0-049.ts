import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-049 消えない星
export const effects: CardEffects = {
  // ■消えない星
  // あなたのユニットがフィールドに出た時、それの基本BPを+1000し、【消滅効果耐性】（対戦相手の効果によって消滅しない）を与える。
  checkDrive: stack =>
    stack.source === stack.processing.owner &&
    stack.target instanceof Unit &&
    EffectHelper.presence(stack, stack.target) === 'present',
  onDrive: async (stack: StackWithCard) => {
    if (!(stack.target instanceof Unit)) return;
    await System.show(stack, '消えない星', '基本BP+1000\n【消滅効果耐性】を与える');
    Effect.modifyBP(stack, stack.processing, stack.target, 1000, { isBaseBP: true });
    Effect.keyword(stack, stack.processing, stack.target, '消滅効果耐性');
  },
};
