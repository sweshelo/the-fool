import type { Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-008 ノーブルドラゴン
export const effects: CardEffects = {
  // ■ウィークネス
  // このユニットがアタックした時、対戦相手の全てのユニットの基本BPを-2000する。
  onAttackSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (!owner.opponent.field.length) return;
    await System.show(stack, 'ウィークネス', '敵全体の基本BP-2000');
    for (const unit of owner.opponent.field) {
      Effect.modifyBP(stack, self, unit, -2000, { isBaseBP: true });
    }
  },
};
