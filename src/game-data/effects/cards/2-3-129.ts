import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-3-129 ハムレイダー
export const effects: CardEffects = {
  // ■ハムドロー
  // あなたのターン終了時、ラウンド数が奇数の場合、あなたはカードを1枚引く。
  // ■ハムエリミネイト
  // あなたのターン終了時、ラウンド数が偶数の場合、対戦相手のデッキからカードを3枚ランダムで消滅させる。
  onTurnEnd: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (stack.source !== owner) return;
    if (stack.core.round % 2 === 1) {
      await System.show(stack, 'ハムドロー', 'カードを1枚引く');
      EffectTemplate.draw(owner, stack.core);
    } else {
      const cards = EffectHelper.random(owner.opponent.deck, 3);
      if (!cards.length) return;
      await System.show(stack, 'ハムエリミネイト', '相手のデッキからランダムで3枚消滅');
      for (const card of cards) Effect.delete(stack, self, card);
    }
  },
};
