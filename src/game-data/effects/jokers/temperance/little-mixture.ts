import type { CardEffects, StackWithCard } from '../../schema/types';
import { Effect, EffectHelper, System } from '../..';

// リトル・ミクスチャー
// ■リトル・ミクスチャー
// あなたのトリガーゾーンにあるカードを1枚選ぶ。それをあなたの手札に戻す。そうした場合、あなたのデッキからトリガーカードをランダムで2枚まであなたのトリガーゾーンにセットする。
export const effects: CardEffects = {
  canUseJoker: (owner, core) =>
    owner.trigger.length > 0 && owner.hand.length < core.room.rule.player.max.hand,
  onJokerSelf: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(
      stack,
      'リトル・ミクスチャー',
      'トリガーゾーンのカードを1枚手札に戻す\nトリガーカードを2枚までセット'
    );
    const [card] = await EffectHelper.selectCard(
      stack,
      owner,
      owner.trigger,
      '手札に戻すカードを選んでください。'
    );
    Effect.move(stack, self, card, 'hand');
    if (owner.hand.includes(card))
      EffectHelper.random(
        owner.deck.filter(c => c.catalog.type === 'trigger'),
        2
      ).forEach(c => Effect.move(stack, self, c, 'trigger'));
  },
};
