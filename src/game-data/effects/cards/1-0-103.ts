import { type Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-103 デビルビルダー
export const effects: CardEffects = {
  // 【貫通】
  // （このユニットの攻撃は対戦相手のユニットを貫通して対戦相手にライフダメージを与える。この能力はこのユニットがフィールドに出た時に付与される）
  // ■ビルドアップ
  // あなたのユニットがアタックするたび、ターン終了時までこのユニットのBPを+2000する。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    await System.show(stack, '貫通', 'ブロックされてもライフダメージを与える');
    Effect.keyword(stack, self, self, '貫通');
  },

  onAttack: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (stack.source !== owner) return;

    await System.show(stack, 'ビルドアップ', 'BP+2000');
    Effect.modifyBP(stack, self, self, 2000, { event: 'turnEnd', count: 1 });
  },
};
