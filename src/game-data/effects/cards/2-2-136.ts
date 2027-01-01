import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-2-136 レッドゾーン
export const effects: CardEffects = {
  // ■レッドゾーン
  // あなたのユニットが戦闘した時、戦闘中のお互いのユニットに5000ダメージを与える。
  checkBattle: stack => !!EffectHelper.battleUnits(stack),
  onBattle: async (stack: StackWithCard) => {
    await System.show(stack, 'レッドゾーン', '戦闘中のお互いのユニットに5000ダメージ');
    for (const unit of [stack.source, stack.target]) {
      if (unit instanceof Unit) Effect.damage(stack, stack.processing, unit, 5000);
    }
  },
};
