import { type Card, Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

const canSummon = (card: Card): card is Unit =>
  EffectHelper.isUnit(card, true) && card.catalog.species?.includes('珍獣') === true;

// 2-0-354 新婚生活
export const effects: CardEffects = {
  // ■新婚生活
  // あなたのコスト2以下の【珍獣】ユニットが破壊された時、あなたのフィールドのユニットが3体以下の場合、あなたの捨札にある進化ユニット以外の【珍獣】ユニットをランダムで2体【特殊召喚】する。
  checkBreak: stack => {
    const owner = stack.processing.owner;
    return (
      stack.target instanceof Unit &&
      stack.target.owner === owner &&
      stack.target.catalog.cost <= 2 &&
      stack.target.catalog.species?.includes('珍獣') === true &&
      owner.field.length <= 3 &&
      owner.trash.filter(canSummon).length >= 2
    );
  },
  onBreak: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, '新婚生活', '捨札から【珍獣】を2体特殊召喚');
    for (const target of EffectHelper.random(owner.trash.filter(canSummon), 2))
      await Effect.summon(stack, self, target);
  },
};
