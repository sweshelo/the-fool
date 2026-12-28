import type { CardEffects, StackWithCard } from '../schema/types';
import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';

// AI-001 火薬玉のポン太
// ■しけった導火線
// このカードがあなたのトリガーゾーンで破壊された時、対戦相手のユニットからランダムで1体に3000ダメージを与える。
export const effects: CardEffects = {
  onLostSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const opponent = owner.opponent;
    if (!opponent.field.some(unit => !unit.leaving)) return;
    await System.show(stack, 'しけった導火線', 'ランダムで3000ダメージ');
    EffectHelper.random(opponent.field.filter(unit => !unit.leaving)).forEach(unit =>
      Effect.damage(stack, self, unit, 3000)
    );
  },
};
