import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-270 合気の神技
export const effects: CardEffects = {
  // ■合気の神技
  // あなたのユニットがブロックした時、あなたのユニットが戦闘中の相手ユニットよりBPが低い場合、ターン終了時までそれのBPを戦闘中の相手ユニットのBPと同じになるように上げ、戦闘中の相手ユニットのBPをあなたのユニットの効果前のBPと同じになるように下げる。
  checkBlock: stack =>
    stack.target instanceof Unit &&
    stack.target.owner === stack.processing.owner &&
    EffectHelper.presence(stack, stack.target) === 'present' &&
    stack.source instanceof Unit &&
    EffectHelper.presence(stack, stack.source) === 'present' &&
    stack.target.currentBP < stack.source.currentBP,
  onBlock: async (stack: StackWithCard) => {
    if (!(stack.target instanceof Unit) || !(stack.source instanceof Unit)) return;
    await System.show(stack, '合気の神技', '戦闘中の相手ユニットとBPを入れ替える');
    const diff = stack.source.currentBP - stack.target.currentBP;
    Effect.modifyBP(stack, stack.processing, stack.target, diff, { event: 'turnEnd', count: 1 });
    Effect.modifyBP(stack, stack.processing, stack.source, -diff, { event: 'turnEnd', count: 1 });
  },
};
