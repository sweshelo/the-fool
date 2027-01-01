import { type Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-049 ジャンヌダルク
export const effects: CardEffects = {
  // 【不屈】
  // ■オルレアンの英雄
  // このユニットがフィールドに出た時、このユニットの基本BPを+［あなたの受けているライフダメージ×2000］する。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(
      stack,
      '不屈＆オルレアンの英雄',
      'ターン終了時に行動権を回復\n基本BP+[ライフダメージ×2000]'
    );
    Effect.keyword(stack, self, self, '不屈');
    const damage = owner.life.max - owner.life.current;
    if (damage > 0) Effect.modifyBP(stack, self, self, damage * 2000, { isBaseBP: true });
  },
};
