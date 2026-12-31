import { System } from '../../engine/system';
import { EffectHelper } from '../../engine/helper';
import { Effect } from '../../engine/effect';
import type { CardEffects, StackWithCard } from '../../schema/types';

export const effects: CardEffects = {
  canUseJoker: (player, _core) => {
    return player.hand.length > 0 && player.deck.length > 0;
  },

  onJokerSelf: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;

    if (owner.hand.length === 0 || owner.deck.length === 0) return;

    await System.show(stack, 'エビルガンビット', '手札1枚捨てる\nデッキから選んで手札に加える');

    // 手札を1枚選んで捨てる
    const [discardCard] = await EffectHelper.selectCard(
      stack,
      owner,
      owner.hand,
      '捨てるカードを選択してください'
    );

    Effect.break(stack, stack.processing, discardCard);

    // デッキからカードを1枚選んで手札に加える
    const [selectedCard] = await EffectHelper.selectCard(
      stack,
      owner,
      owner.deck,
      'デッキから手札に加えるカードを選択してください'
    );

    Effect.move(stack, stack.processing, selectedCard, 'hand');
  },
};
