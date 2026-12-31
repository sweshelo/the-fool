import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-097 ゾンビ・パウダー
export const effects: CardEffects = {
  // ■ゾンビ・パウダー
  // （このインターセプトは5回使用すると捨札にいく）
  // 対戦相手のユニットがフィールドに出た時、対戦相手の手札が2枚以下の場合、それの基本BPを-2000する。
  checkDrive: stack =>
    stack.source === stack.processing.owner.opponent &&
    stack.target instanceof Unit &&
    EffectHelper.presence(stack, stack.target) === 'present' &&
    stack.processing.owner.opponent.hand.length <= 2,
  onDrive: async (stack: StackWithCard) => {
    if (!(stack.target instanceof Unit)) return;
    await System.show(stack, 'ゾンビ・パウダー', '基本BP-2000');
    Effect.modifyBP(stack, stack.processing, stack.target, -2000, { isBaseBP: true });
  },
};
