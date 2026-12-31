import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-361 避暑地
export const effects: CardEffects = {
  // ■避暑地
  // あなたのユニットがフィールドに出た時、それの基本BPを2倍にし、【不屈】を与える。そうした場合、それの行動権を消費する。
  checkDrive: stack =>
    stack.source === stack.processing.owner &&
    stack.target instanceof Unit &&
    EffectHelper.presence(stack, stack.target) === 'present',
  onDrive: async (stack: StackWithCard) => {
    if (!(stack.target instanceof Unit)) return;
    await System.show(stack, '避暑地', '基本BPを2倍\n【不屈】を与える\n行動権を消費');
    Effect.modifyBP(stack, stack.processing, stack.target, stack.target.bp, { isBaseBP: true });
    Effect.keyword(stack, stack.processing, stack.target, '不屈');
    Effect.activate(stack, stack.processing, stack.target, false);
  },
};
