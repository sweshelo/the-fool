import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-2-101 夢幻のアリエル
export const effects: CardEffects = {
  // ■泡沫の微熱
  // 対戦相手のユニットがフィールドに出た時、このユニットを破壊する。そうした場合、フィールドに出たユニットに5000ダメージを与える。
  onDrive: async (stack: StackWithCard<Unit>) => {
    const { processing: self, target } = stack;
    if (
      self.leaving ||
      !(target instanceof Unit) ||
      target.owner !== self.owner.opponent ||
      EffectHelper.presence(stack, target) !== 'present'
    )
      return;

    await System.show(stack, '泡沫の微熱', '自身を破壊\n5000ダメージ');
    Effect.break(stack, self, self);
    Effect.damage(stack, self, target, 5000);
  },
};
