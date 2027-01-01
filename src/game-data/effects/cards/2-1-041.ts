import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-1-041 霹靂の調べ
export const effects: CardEffects = {
  // ■霹靂の調べ
  // 対戦相手のユニットがフィールドに出た時、それの行動権を消費する。
  checkDrive: stack =>
    stack.source === stack.processing.owner.opponent &&
    stack.target instanceof Unit &&
    EffectHelper.presence(stack, stack.target) === 'present',
  onDrive: async (stack: StackWithCard) => {
    if (!(stack.target instanceof Unit)) return;
    await System.show(stack, '霹靂の調べ', '行動権を消費');
    Effect.activate(stack, stack.processing, stack.target, false);
  },
};
