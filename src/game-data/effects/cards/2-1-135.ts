import { Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-1-135 漢の憩い場
export const effects: CardEffects = {
  // ■漢の憩い場
  // あなたのコスト1以下のユニットがフィールドに出た時、あなたのコスト2以上の全てのユニットのBPをターン終了時まで+3000する。
  checkDrive: stack =>
    stack.source === stack.processing.owner &&
    stack.target instanceof Unit &&
    stack.target.catalog.cost <= 1 &&
    stack.processing.owner.field.some(unit => unit.catalog.cost >= 2),
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '漢の憩い場', '味方のコスト2以上のユニットのBP+3000');
    for (const unit of owner.field.filter(unit => unit.catalog.cost >= 2)) {
      Effect.modifyBP(stack, stack.processing, unit, 3000, { event: 'turnEnd', count: 1 });
    }
  },
};
