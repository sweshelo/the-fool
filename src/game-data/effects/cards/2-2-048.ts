import { type Card, type Unit } from '@/package/core/class/card';
import { Color } from '@/submodule/suit/constant/color';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

const canSummon = (card: Card): card is Unit =>
  EffectHelper.isUnit(card, true) && card.catalog.cost <= 3 && card.catalog.color === Color.BLUE;

// 2-2-048 百鬼夜行
export const effects: CardEffects = {
  // ■百鬼夜行
  // あなたのユニットがフィールドに出た時、あなたのフィールドにユニットが4体以下で、あなたの捨札の青属性のカードが15枚以上ある場合、あなたの捨札にある進化ユニット以外のコスト3以下の青属性ユニットをランダムで4体まで【特殊召喚】する。
  checkDrive: stack => {
    const owner = stack.processing.owner;
    return (
      stack.source === owner &&
      owner.trash.filter(card => card.catalog.color === Color.BLUE).length >= 15 &&
      owner.field.length < stack.core.room.rule.player.max.field &&
      owner.trash.some(canSummon)
    );
  },
  onDrive: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, '百鬼夜行', '捨札から青属性のコスト3以下のユニットを4体まで特殊召喚');
    const count = Math.min(4, stack.core.room.rule.player.max.field - owner.field.length);
    for (const target of EffectHelper.random(owner.trash.filter(canSummon), count))
      await Effect.summon(stack, self, target);
  },
};
