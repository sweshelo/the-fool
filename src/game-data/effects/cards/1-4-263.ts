import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-263 脱出装置
export const effects: CardEffects = {
  // ■脱出装置
  // あなたのユニットが戦闘によって破壊された時、そのユニットと戦闘をした相手ユニットをお互いのプレイヤーの手札に戻す。
  checkBreak: stack =>
    stack.target instanceof Unit &&
    stack.target.owner === stack.processing.owner &&
    EffectHelper.presence(stack, stack.target) === 'leaving' &&
    stack.option?.type === 'break' &&
    stack.option.cause === 'battle' &&
    stack.source instanceof Unit &&
    stack.source.owner === stack.processing.owner.opponent &&
    EffectHelper.presence(stack, stack.source) !== 'gone',
  onBreak: async (stack: StackWithCard) => {
    if (!(stack.target instanceof Unit) || !(stack.source instanceof Unit)) return;
    await System.show(stack, '脱出装置', '戦闘した両ユニットを手札に戻す');
    Effect.bounce(stack, stack.processing, stack.target, 'hand');
    Effect.bounce(stack, stack.processing, stack.source, 'hand');
  },
};
