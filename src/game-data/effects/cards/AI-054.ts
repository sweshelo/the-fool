import type { CardEffects, StackWithCard } from '../schema/types';
import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';

// AI-054 屋台の大当たり
// ■屋台の大当たり
// あなたのユニットがプレイヤーアタックに成功した時、あなたのデッキからランダムで3枚を公開する。対戦相手はその中から1枚を選び、あなたの手札に加える。そのカードのコストがアタックしたユニットのコストと同じ場合、あなたのCPを+2する。
export const effects: CardEffects = {
  checkPlayerAttack: (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    return (
      stack.source instanceof Unit &&
      stack.source.owner === owner &&
      owner.deck.length >= 3 &&
      owner.hand.length < stack.core.room.rule.player.max.hand
    );
  },
  onPlayerAttack: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    const opponent = owner.opponent;
    if (!(stack.source instanceof Unit)) return;
    const cards = EffectHelper.random(owner.deck, 3);
    await System.show(stack, '屋台の大当たり', 'デッキから3枚公開\n条件に応じてCP+2');
    const [card] = await EffectHelper.selectCard(
      stack,
      opponent,
      cards,
      '相手の手札に加えるカードを選んでください。'
    );

    Effect.move(stack, self, card, 'hand');
    if (card.catalog.cost === stack.source.catalog.cost) {
      Effect.modifyCP(stack, self, owner, 2);
    }
  },
};
