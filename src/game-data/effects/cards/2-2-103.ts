import type { Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-2-103 キマイラ
export const effects: CardEffects = {
  // ■ギュスターヴ・アロー
  // このユニットがフィールドに出た時、あなたの全てのユニットに【スピードムーブ】を与える。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    await System.show(stack, 'ギュスターヴ・アロー', '味方全体に【スピードムーブ】を与える');
    stack.processing.owner.field.forEach(unit => Effect.speedMove(stack, unit));
  },
};
