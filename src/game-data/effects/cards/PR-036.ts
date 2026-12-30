import { Color } from '@/submodule/suit/constant/color';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-036 光のエレメント・コア
export const effects: CardEffects = {
  // ■光のエレメント・コア
  // あなたのターン開始時、あなたのフィールドに黄属性ユニットが2体以上いる場合、あなたの黄属性ユニットに【加護】を与える。
  // あなたのユニットがフィールドに出た時、あなたのフィールドに黄属性ユニットが2体以上いる場合、黄属性のカードを2枚までランダムで手札に加える。
  checkTurnStart: stack =>
    stack.source === stack.processing.owner &&
    stack.processing.owner.field.filter(unit => unit.catalog.color === Color.YELLOW).length >= 2,
  onTurnStart: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '光のエレメント・コア', '味方の黄属性ユニットに【加護】を与える');
    for (const unit of owner.field.filter(unit => unit.catalog.color === Color.YELLOW))
      Effect.keyword(stack, stack.processing, unit, '加護');
  },

  checkDrive: stack =>
    stack.source === stack.processing.owner &&
    stack.processing.owner.field.filter(unit => unit.catalog.color === Color.YELLOW).length >= 2 &&
    stack.processing.owner.hand.length < stack.core.room.rule.player.max.hand,
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(
      stack,
      '光のエレメント・コア',
      '黄属性のカードを2枚までランダムで手札に加える'
    );
    const cards = owner.deck.filter(card => card.catalog.color === Color.YELLOW);
    for (const card of EffectHelper.random(cards, 2))
      Effect.move(stack, stack.processing, card, 'hand');
  },
};
