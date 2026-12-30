import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-122 隠された悪意
export const effects: CardEffects = {
  // ■隠された悪意
  // あなたのユニットが戦闘によって破壊された時、戦闘をした相手ユニットを破壊する。
  checkBreak: stack =>
    stack.target instanceof Unit &&
    stack.target.owner === stack.processing.owner &&
    EffectHelper.presence(stack, stack.target) === 'leaving' &&
    stack.option?.type === 'break' &&
    stack.option.cause === 'battle' &&
    stack.source instanceof Unit &&
    stack.source.owner === stack.processing.owner.opponent &&
    EffectHelper.presence(stack, stack.source) === 'present',
  onBreak: async (stack: StackWithCard) => {
    if (!(stack.source instanceof Unit)) return;
    await System.show(stack, '隠された悪意', '戦闘した敵を破壊');
    Effect.break(stack, stack.processing, stack.source);
  },
};
