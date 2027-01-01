import type { Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-033 ダイダラボッチ
export const effects: CardEffects = {
  // ■大山の巨躯
  // 対戦相手のフィールドにいるユニット数があなたのフィールドにいるユニット数より多い場合、以下の効果が発動する。
  // このユニットがフィールドに出た時、それに【不屈】を与える。
  // このユニットがブロックした時、ターン終了時までこのユニットのBPを+4000する。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (owner.field.length >= owner.opponent.field.length) return;
    await System.show(stack, '大山の巨躯', '【不屈】を得る');
    Effect.keyword(stack, self, self, '不屈');
  },

  onBlockSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (owner.field.length >= owner.opponent.field.length) return;
    await System.show(stack, '大山の巨躯', 'BP+4000');
    Effect.modifyBP(stack, self, self, 4000, { event: 'turnEnd', count: 1 });
  },
};
