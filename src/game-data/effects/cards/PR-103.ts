import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-103 武の化身・呂布
export const effects: CardEffects = {
  // ■武の化身・呂布
  // あなたのユニットがフィールドに出た時、それにスピードムーブを与え、ターン終了時までBPを+10000する。
  checkDrive: stack =>
    stack.source === stack.processing.owner &&
    stack.target instanceof Unit &&
    EffectHelper.presence(stack, stack.target) === 'present',
  onDrive: async (stack: StackWithCard) => {
    if (!(stack.target instanceof Unit)) return;
    await System.show(stack, '武の化身・呂布', '【スピードムーブ】を与える\nBP+10000');
    Effect.speedMove(stack, stack.target);
    Effect.modifyBP(stack, stack.processing, stack.target, 10000, { event: 'turnEnd', count: 1 });
  },
};
