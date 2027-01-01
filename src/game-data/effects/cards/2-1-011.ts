import { type Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-1-011 アイスプリースト
export const effects: CardEffects = {
  // ■黒氷の転生術
  // このユニットがプレイヤーアタックに成功した時、あなたの捨札にあるカードを1枚ランダムで手札に加える。
  onPlayerAttackSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const [card] = EffectHelper.random(owner.trash);
    if (!card || owner.hand.length >= stack.core.room.rule.player.max.hand) return;

    await System.show(stack, '黒氷の転生術', '捨札から1枚回収');
    Effect.move(stack, self, card, 'hand');
  },
};
