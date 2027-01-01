import { type Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-046 バブレスウルフィン
export const effects: CardEffects = {
  // 【貫通】
  // （このユニットの攻撃は対戦相手のユニットを貫通して対戦相手にライフダメージを与える。この能力はこのユニットがフィールドに出た時に付与される）
  // ■野生の解放
  // このユニットが戦闘した時、ターン終了時までこのユニットのBPを+1000する。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    await System.show(stack, '貫通', 'ブロックを貫通してプレイヤーにダメージを与える');
    Effect.keyword(stack, self, self, '貫通');
  },

  onBattleSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    await System.show(stack, '野生の解放', 'BP+1000');
    Effect.modifyBP(stack, self, self, 1000, { event: 'turnEnd', count: 1 });
  },
};
