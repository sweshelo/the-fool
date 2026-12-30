import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-002 ONI番長
export const effects: CardEffects = {
  // ■ONIバット
  // このユニットが戦闘した時、戦闘中の相手ユニットよりこのユニットのBPが低い場合、対戦相手のユニットからランダムで2体に3000ダメージを与える。
  onBattleSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const battle = EffectHelper.battleUnits(stack);
    if (!battle || battle.own.currentBP >= battle.opponent.currentBP) return;
    await System.show(stack, 'ONIバット', 'ランダムな敵2体に3000ダメージ');
    for (const unit of EffectHelper.random(owner.opponent.field, 2))
      Effect.damage(stack, self, unit, 3000);
  },
};
