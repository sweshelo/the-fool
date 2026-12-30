import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// SP-051 大雪警報
export const effects: CardEffects = {
  // ■大雪警報
  // （このインターセプトは5回使用すると捨札にいく）
  // 対戦相手のユニットがフィールドに出た時、それの基本BPを-2000し、【沈黙】を与える。
  checkDrive: stack =>
    stack.source === stack.processing.owner.opponent &&
    stack.target instanceof Unit &&
    EffectHelper.presence(stack, stack.target) === 'present',
  onDrive: async (stack: StackWithCard) => {
    if (!(stack.target instanceof Unit)) return;
    await System.show(stack, '大雪警報', '基本BP-2000\n【沈黙】を与える');
    Effect.modifyBP(stack, stack.processing, stack.target, -2000, { isBaseBP: true });
    Effect.keyword(stack, stack.processing, stack.target, '沈黙');
  },
};
