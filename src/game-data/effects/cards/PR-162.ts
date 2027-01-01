import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

export const effects: CardEffects = {
  // ■ホーンテッドハウス
  // 対戦相手の進化ユニットがフィールドに出た時、それに【沈黙】を与え、あなたの紫ゲージを+2する。
  checkDrive: (stack: StackWithCard): boolean => {
    const owner = stack.processing.owner;
    return (
      stack.target instanceof Unit &&
      stack.target.catalog.type === 'advanced_unit' &&
      stack.target.owner.id === owner.opponent.id &&
      EffectHelper.presence(stack, stack.target) === 'present'
    );
  },

  onDrive: async (stack: StackWithCard): Promise<void> => {
    const self = stack.processing;
    const target = stack.target;
    if (!(target instanceof Unit)) return;
    await System.show(stack, 'ホーンテッドハウス', '【沈黙】を与える\n紫ゲージ+2');
    Effect.keyword(stack, self, target, '沈黙');
    await Effect.modifyPurple(stack, self, self.owner, 2);
  },
};
