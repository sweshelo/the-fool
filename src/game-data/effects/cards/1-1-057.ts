import { type Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-1-057 アレキサンダー
export const effects: CardEffects = {
  // 【固着】
  // （このユニットは対戦相手の効果によって手札に戻らない。この能力はこのユニットがフィールドに出た時に付与される）
  // 【王の治癒力】
  // （このユニットは自身のBP未満のダメージを受けない）
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    await System.show(
      stack,
      '固着＆王の治癒力',
      '相手の効果で手札に戻らない\n自身のBP未満のダメージを受けない'
    );
    Effect.keyword(stack, self, self, '固着');
    Effect.keyword(stack, self, self, '王の治癒力');
  },
};
