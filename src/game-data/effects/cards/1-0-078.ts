import { Unit } from '@/package/core/class/card';
import { EffectHelper } from '@/game-data/effects/engine/helper';
import type { CardEffects, StackWithCard } from '../schema/types';
import { System } from '../engine/system';
import { Effect } from '../engine/effect';

export const effects: CardEffects = {
  // ユニットが生存していない可能性があるので生存チェックを行う
  checkDrive: stack =>
    stack.target instanceof Unit &&
    stack.target.owner.id === stack.processing.owner.id &&
    EffectHelper.presence(stack, stack.target) === 'present',
  onDrive: async (stack: StackWithCard) => {
    if (stack.target instanceof Unit) {
      await System.show(stack, 'インペリアルソード', '【スピードムーブ】を与える');
      Effect.speedMove(stack, stack.target);
    }
  },
};
