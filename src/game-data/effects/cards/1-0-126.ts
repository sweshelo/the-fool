import { Unit } from '@/package/core/class/card';
import { Parry } from '@/package/core/class/parry';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-126 パリィ
export const effects: CardEffects = {
  // ■パリィ
  // あなたのユニットがブロックした時、ターン終了時までそれのBPを+2000する。戦闘終了時までお互いのプレイヤーは全ての効果を発動できない。
  checkBlock: stack =>
    stack.target instanceof Unit &&
    stack.target.owner === stack.processing.owner &&
    EffectHelper.presence(stack, stack.target) === 'present',
  onBlock: async (stack: StackWithCard) => {
    const self = stack.processing;
    if (!(stack.target instanceof Unit)) return;
    await System.show(stack, 'パリィ', 'BP+2000\n全ての効果を発動できない');
    Effect.modifyBP(stack, self, stack.target, 2000, { event: 'turnEnd', count: 1 });
    throw new Parry(self);
  },
};
