import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-049 繁栄の対価
export const effects: CardEffects = {
  // ■繁栄の対価
  // 対戦相手のコスト5以下の進化ユニットがフィールドに出た時、それを対戦相手の手札に戻す。フィールドに出た進化ユニットのコストが2以下の場合、手札に戻る代わりにそれを破壊する。
  checkDrive: stack =>
    stack.source === stack.processing.owner.opponent &&
    stack.target instanceof Unit &&
    EffectHelper.presence(stack, stack.target) === 'present' &&
    stack.target.catalog.type === 'advanced_unit' &&
    stack.target.catalog.cost <= 5,
  onDrive: async (stack: StackWithCard) => {
    if (!(stack.target instanceof Unit)) return;
    if (stack.target.catalog.cost <= 2) {
      await System.show(stack, '繁栄の対価', '進化ユニットを破壊');
      Effect.break(stack, stack.processing, stack.target);
    } else {
      await System.show(stack, '繁栄の対価', '進化ユニットを手札に戻す');
      Effect.bounce(stack, stack.processing, stack.target, 'hand');
    }
  },
};
