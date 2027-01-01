import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-2-139 運命を繋ぐ糸
export const effects: CardEffects = {
  // ■運命を繋ぐ糸
  // あなたのターン開始時、あなたのユニットが2体以上いる場合、あなたの全てのユニットの行動権を消費する。そうした場合、あなたのデッキからカードを1枚選んで手札に加える。
  checkTurnStart: stack =>
    stack.source === stack.processing.owner &&
    stack.processing.owner.field.length >= 2 &&
    stack.processing.owner.deck.length > 0 &&
    stack.processing.owner.hand.length < stack.core.room.rule.player.max.hand,
  onTurnStart: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(
      stack,
      '運命を繋ぐ糸',
      '味方全体の行動権を消費\nデッキから1枚選んで手札に加える'
    );
    for (const unit of owner.field) Effect.activate(stack, stack.processing, unit, false);
    const [card] = await EffectHelper.selectCard(
      stack,
      owner,
      owner.deck,
      '手札に加えるカードを選択してください'
    );
    Effect.move(stack, stack.processing, card, 'hand');
  },
};
