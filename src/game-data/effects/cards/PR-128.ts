import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-128 ２挺拳銃
export const effects: CardEffects = {
  // ■2挺拳銃
  // あなたのコスト2以上のユニットがフィールドに出た時、それを破壊する。そうした場合、ランダムで相手のユニット2体にそのユニットのBP分のダメージを与える。
  checkDrive: stack =>
    stack.source === stack.processing.owner &&
    stack.target instanceof Unit &&
    EffectHelper.presence(stack, stack.target) === 'present' &&
    stack.target.catalog.cost >= 2,
  onDrive: async (stack: StackWithCard) => {
    if (!(stack.target instanceof Unit)) return;
    await System.show(
      stack,
      '2挺拳銃',
      'フィールドに出たユニットを破壊\nランダムで2体に[破壊したユニットのBP]ダメージ'
    );
    Effect.break(stack, stack.processing, stack.target);
    for (const unit of EffectHelper.random(stack.processing.owner.opponent.field, 2))
      Effect.damage(stack, stack.processing, unit, stack.target.currentBP);
  },
};
