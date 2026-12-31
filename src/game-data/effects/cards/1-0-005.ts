import { type Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-005 ヘルハウンド
export const effects: CardEffects = {
  // ■トリガーロスト
  // このユニットがフィールドに出た時、対戦相手のトリガーゾーンにあるカードを1枚ランダムで破壊する。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const [card] = EffectHelper.random(self.owner.opponent.trigger);
    if (!card) return;

    await System.show(stack, 'トリガーロスト', 'トリガーゾーンを1枚破壊');
    Effect.break(stack, self, card);
  },
};
