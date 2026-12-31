import { type Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-114 シャルロット
export const effects: CardEffects = {
  // ■勝手気まま
  // このユニットが戦闘した時、あなたのデッキからカードを3枚ランダムで捨てる。
  // ■リバイブ
  // このユニットが破壊された時、あなたの捨札にあるカードを1枚ランダムで手札に加える。
  onBattleSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (!owner.deck.length) return;

    await System.show(stack, '勝手気まま', 'デッキから3枚捨てる');
    for (const card of EffectHelper.random(owner.deck, 3)) Effect.move(stack, self, card, 'trash');
  },

  onBreakSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const [card] = EffectHelper.random(owner.trash);
    if (!card || owner.hand.length >= stack.core.room.rule.player.max.hand) return;

    await System.show(stack, 'リバイブ', '捨札から1枚回収');
    Effect.move(stack, self, card, 'hand');
  },
};
