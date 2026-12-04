import { Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

export const effects: CardEffects = {
  // ■猫の大移動
  // ［▲3］あなたのユニットがフィールドに出た時、あなたの紫ゲージが3以上の場合、ターン終了時まであなたの全てのユニットに【スピードムーブ】を与える。
  checkDrive: (stack: StackWithCard): boolean => {
    const owner = stack.processing.owner;
    return (
      stack.target instanceof Unit && stack.target.owner.id === owner.id && (owner.purple ?? 0) >= 3
    );
  },

  onDrive: async (stack: StackWithCard): Promise<void> => {
    await System.show(stack, '猫の大移動', '味方全体に【スピードムーブ】を与える');
    stack.processing.owner.field.forEach(unit => Effect.speedMove(stack, unit));
  },
};
