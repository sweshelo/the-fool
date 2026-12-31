import { Intercept } from '@/package/core/class/card';
import { Color } from '@/submodule/suit/constant/color';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-364 闇のエレメント・コア
export const effects: CardEffects = {
  // ■闇のエレメント・コア
  // あなたのターン開始時、あなたのフィールドに紫属性ユニットが2体以上いる場合、あなたのCPを+3する。
  // あなたのユニットがフィールドに出た時、あなたのフィールドに紫属性ユニットが2体以上いる場合、あなたの捨札にある紫属性のインターセプトカードを2枚までランダムで手札に加える。
  checkTurnStart: stack => {
    const owner = stack.processing.owner;
    return (
      stack.source === owner &&
      owner.field.filter(unit => unit.catalog.color === Color.PURPLE).length >= 2
    );
  },
  onTurnStart: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, '闇のエレメント・コア', 'CP+3');
    Effect.modifyCP(stack, self, owner, 3);
  },

  checkDrive: stack => {
    const owner = stack.processing.owner;
    return (
      stack.source === owner &&
      owner.field.filter(unit => unit.catalog.color === Color.PURPLE).length >= 2 &&
      owner.hand.length < stack.core.room.rule.player.max.hand &&
      owner.trash.some(card => card instanceof Intercept && card.catalog.color === Color.PURPLE)
    );
  },
  onDrive: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(
      stack,
      '闇のエレメント・コア',
      '捨札から紫属性インターセプトカードを2枚まで回収'
    );
    for (const card of EffectHelper.random(
      owner.trash.filter(card => card instanceof Intercept && card.catalog.color === Color.PURPLE),
      Math.min(2, stack.core.room.rule.player.max.hand - owner.hand.length)
    ))
      Effect.move(stack, self, card, 'hand');
  },
};
