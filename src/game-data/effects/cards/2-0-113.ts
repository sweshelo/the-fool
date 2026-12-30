import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

async function interceptDraw(stack: StackWithCard<Unit>) {
  const self = stack.processing;
  const owner = self.owner;
  const cards = owner.deck.filter(card => card.catalog.type === 'intercept');
  if (!cards.length || owner.hand.length >= stack.core.room.rule.player.max.hand) return;
  await System.show(stack, 'インターセプトドロー', 'インターセプトカードを1枚選んで手札に加える');
  const [card] = await EffectHelper.selectCard(
    stack,
    owner,
    cards,
    '手札に加えるインターセプトカードを選択してください'
  );
  Effect.move(stack, self, card, 'hand');
}

// 2-0-113 ガラテイア
export const effects: CardEffects = {
  // ■インターセプトドロー
  // このユニットが戦闘に勝利した時、またはプレイヤーアタックに成功した時、あなたのデッキからインターセプトカードを1枚選んで手札に加える。
  onWinSelf: interceptDraw,
  onPlayerAttackSelf: interceptDraw,
};
