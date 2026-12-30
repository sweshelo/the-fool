import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-2-106 牙忍・オルトロス
export const effects: CardEffects = {
  // ■翻弄の剣舞
  // 対戦相手のユニットがフィールドに出た時、このユニットを破壊する。そうした場合、フィールドに出たユニットの行動権を消費する。フィールドに出たユニットがコスト2以下の場合、このユニットを破壊する代わりに手札に戻す。
  onDrive: async (stack: StackWithCard<Unit>) => {
    const { processing: self, target } = stack;
    if (
      self.leaving ||
      !(target instanceof Unit) ||
      target.owner !== self.owner.opponent ||
      EffectHelper.presence(stack, target) !== 'present'
    )
      return;

    if (target.catalog.cost <= 2) {
      await System.show(stack, '翻弄の剣舞', '自身を手札に戻す\n行動権を消費');
      Effect.bounce(stack, self, self, 'hand');
    } else {
      await System.show(stack, '翻弄の剣舞', '自身を破壊\n行動権を消費');
      Effect.break(stack, self, self);
    }
    Effect.activate(stack, self, target, false);
  },
};
