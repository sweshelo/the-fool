import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-2-127 全ては夢の中
export const effects: CardEffects = {
  // ■全ては夢の中
  // 対戦相手のユニットがフィールドに出た時、そのユニットを手札に戻す。対戦相手のCPを+3する。
  checkDrive: stack =>
    stack.source.id === stack.processing.owner.opponent.id &&
    EffectHelper.presence(stack, stack.target) === 'present',
  onDrive: async (stack: StackWithCard) => {
    const { processing, target } = stack;
    if (!(target instanceof Unit)) return;

    await System.show(stack, '全ては夢の中', '手札に戻す\n対戦相手のCP+3');
    Effect.bounce(stack, processing, target, 'hand');
    Effect.modifyCP(stack, processing, processing.owner.opponent, 3);
  },
};
