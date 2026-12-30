import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-324 いつか私も
export const effects: CardEffects = {
  // ■いつか私も
  // あなたのユニットがフィールドに出た時、対戦相手の全てのユニットの基本BPを+1000する。そうした場合、フィールドに出たユニットの基本BPを+［対戦相手のフィールドにいるユニットの数×1000］する。
  checkDrive: stack =>
    stack.source === stack.processing.owner &&
    stack.target instanceof Unit &&
    EffectHelper.presence(stack, stack.target) === 'present' &&
    stack.processing.owner.opponent.field.length > 0,
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    if (!(stack.target instanceof Unit)) return;
    await System.show(stack, 'いつか私も', '敵全体の基本BP+1000\n基本BP+[敵ユニット数×1000]');
    for (const unit of owner.opponent.field) {
      Effect.modifyBP(stack, stack.processing, unit, 1000, { isBaseBP: true });
    }
    Effect.modifyBP(stack, stack.processing, stack.target, owner.opponent.field.length * 1000, {
      isBaseBP: true,
    });
  },
};
