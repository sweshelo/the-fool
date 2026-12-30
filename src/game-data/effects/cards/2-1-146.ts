import { Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-1-146 人造細菌
export const effects: CardEffects = {
  // ■人造細菌
  // 対戦相手のユニットがフィールドに出た時、そのユニットと同じ種族の対戦相手の全てのユニットの基本BPを-3000する。
  checkDrive: stack =>
    stack.source === stack.processing.owner.opponent &&
    stack.target instanceof Unit &&
    !!stack.target.catalog.species?.length,
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    if (!(stack.target instanceof Unit)) return;
    await System.show(stack, '人造細菌', '同じ種族の敵全体の基本BP-3000');
    const species = stack.target.catalog.species ?? [];
    for (const unit of owner.opponent.field) {
      if (unit.catalog.species?.some(kind => species.includes(kind))) {
        Effect.modifyBP(stack, stack.processing, unit, -3000, { isBaseBP: true });
      }
    }
  },
};
