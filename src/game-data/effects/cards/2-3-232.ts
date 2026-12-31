import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-3-232 ロストテクノロジー
export const effects: CardEffects = {
  // ■ロストテクノロジー
  // あなたのターン開始時、お互いのプレイヤーは手札を全てデッキに戻す。そうした場合、お互いに［デッキに戻したカードの枚数］枚カードを引く。
  checkTurnStart: stack =>
    stack.source === stack.processing.owner &&
    stack.core.players.some(player => player.hand.length > 0),
  onTurnStart: async (stack: StackWithCard) => {
    const self = stack.processing;

    await System.show(
      stack,
      'ロストテクノロジー',
      'お互いの手札を全てデッキに戻す\n戻した枚数カードを引く'
    );
    for (const player of stack.core.players) {
      const hand = [...player.hand];
      for (const card of hand) Effect.move(stack, self, card, 'deck');
      for (const card of EffectHelper.random(player.deck, hand.length))
        Effect.move(stack, self, card, 'hand');
    }
  },
};
