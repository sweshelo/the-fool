import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-2-145 合戦の鬨
export const effects: CardEffects = {
  // ■合戦の鬨
  // あなたのコスト5以上のユニットがフィールドに出た時、あなたの全てのユニットの基本BPを+2000する。
  // あなたのコスト5以上のユニットがアタックした時、あなたの全てのユニットに【貫通】を与える。
  checkDrive: stack =>
    stack.source === stack.processing.owner &&
    stack.target instanceof Unit &&
    EffectHelper.presence(stack, stack.target) === 'present' &&
    stack.target.catalog.cost >= 5,
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '合戦の鬨', '味方全体の基本BP+2000');
    for (const unit of owner.field) {
      Effect.modifyBP(stack, stack.processing, unit, 2000, { isBaseBP: true });
    }
  },

  checkAttack: stack =>
    stack.source === stack.processing.owner &&
    stack.target instanceof Unit &&
    EffectHelper.presence(stack, stack.target) === 'present' &&
    stack.target.catalog.cost >= 5,
  onAttack: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '合戦の鬨', '味方全体に【貫通】を与える');
    for (const unit of owner.field) Effect.keyword(stack, stack.processing, unit, '貫通');
  },
};
