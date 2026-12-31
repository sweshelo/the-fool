import { type Card, Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

const sameCost =
  (cost: number) =>
  (card: Card): card is Unit =>
    EffectHelper.isUnit(card, true) && card.catalog.cost === cost;

// PR-173 待ち望んだ再会
export const effects: CardEffects = {
  // ■待ち望んだ再会
  // 対戦相手のユニットがフィールドに出た時、あなたのフィールドにユニットが4体以下の場合、それと同じコストの進化ユニット以外のユニットを捨札から1体【特殊召喚】する。
  checkDrive: stack => {
    const owner = stack.processing.owner;
    return (
      stack.source === owner.opponent &&
      stack.target instanceof Unit &&
      owner.field.length < stack.core.room.rule.player.max.field &&
      owner.trash.some(sameCost(stack.target.catalog.cost))
    );
  },
  onDrive: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    if (!(stack.target instanceof Unit)) return;

    await System.show(stack, '待ち望んだ再会', '捨札から同じコストのユニットを【特殊召喚】');
    const [card] = await EffectHelper.selectCard(
      stack,
      owner,
      owner.trash.filter(sameCost(stack.target.catalog.cost)),
      '特殊召喚するカードを選択してください'
    );
    await Effect.summon(stack, self, card);
  },
};
