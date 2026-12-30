import { Color } from '@/submodule/suit/constant/color';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-037 水のエレメント・コア
export const effects: CardEffects = {
  // ■水のエレメント・コア
  // あなたのターン開始時、あなたのフィールドに青属性ユニットが2体以上いる場合、あなたのCPを+3する。
  // あなたのユニットがフィールドに出た時、あなたのフィールドに青属性ユニットが2体以上いる場合、青属性のカードを2枚までランダムで手札に加える。
  checkTurnStart: stack =>
    stack.source === stack.processing.owner &&
    stack.processing.owner.field.filter(unit => unit.catalog.color === Color.BLUE).length >= 2,
  onTurnStart: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '水のエレメント・コア', 'CP+3');
    Effect.modifyCP(stack, stack.processing, owner, 3);
  },

  checkDrive: stack =>
    stack.source === stack.processing.owner &&
    stack.processing.owner.field.filter(unit => unit.catalog.color === Color.BLUE).length >= 2 &&
    stack.processing.owner.hand.length < stack.core.room.rule.player.max.hand,
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(
      stack,
      '水のエレメント・コア',
      '青属性のカードを2枚までランダムで手札に加える'
    );
    const cards = owner.deck.filter(card => card.catalog.color === Color.BLUE);
    for (const card of EffectHelper.random(cards, 2))
      Effect.move(stack, stack.processing, card, 'hand');
  },
};
