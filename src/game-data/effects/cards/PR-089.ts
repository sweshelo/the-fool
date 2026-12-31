import { type Card, Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

const canSummon = (card: Card): card is Unit =>
  EffectHelper.isUnit(card, true) && card.catalog.cost <= 4;

// PR-089 蒼き禁術
export const effects: CardEffects = {
  // ■蒼き禁術
  // あなたのユニットが効果で破壊された時、あなたのフィールドのユニットが4体以下の場合、あなたの捨札にある進化ユニット以外のコスト4以下のユニットをランダムで1体【特殊召喚】する。
  checkBreak: stack => {
    const owner = stack.processing.owner;
    return (
      stack.target instanceof Unit &&
      stack.target.owner === owner &&
      EffectHelper.isBreakByEffect(stack) &&
      owner.field.length < stack.core.room.rule.player.max.field &&
      owner.trash.some(canSummon)
    );
  },
  onBreak: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, '蒼き禁術', '捨札からコスト4以下のユニットを特殊召喚');
    const [target] = EffectHelper.random(owner.trash.filter(canSummon));
    if (target) await Effect.summon(stack, self, target);
  },
};
