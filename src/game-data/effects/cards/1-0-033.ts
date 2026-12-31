import { type Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-033 ヴァイパー
export const effects: CardEffects = {
  // ■リバイブ
  // このユニットがフィールドに出た時、あなたの捨札にあるユニットカードを1枚ランダムで手札に加える。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (owner.hand.length >= stack.core.room.rule.player.max.hand) return;
    const [card] = EffectHelper.random(owner.trash.filter(card => EffectHelper.isUnit(card)));
    if (!card) return;

    await System.show(stack, 'リバイブ', '捨札のユニットを1枚回収');
    Effect.move(stack, self, card, 'hand');
  },
};
