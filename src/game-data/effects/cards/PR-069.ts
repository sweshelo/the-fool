import { type Card, type Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

const canSummon = (card: Card): card is Unit =>
  EffectHelper.isUnit(card, true) && card.catalog.cost <= 3;

// PR-069 傀儡士の秘術
export const effects: CardEffects = {
  // ■傀儡士の秘術
  // 対戦相手のターン終了時、あなたのフィールドのユニットが4体以下の場合、あなたの捨札にある進化ユニットカード以外のコスト3以下のユニットをランダムで1体【特殊召喚】する。
  checkTurnEnd: stack => {
    const owner = stack.processing.owner;
    return (
      stack.source === owner.opponent &&
      owner.field.length < stack.core.room.rule.player.max.field &&
      owner.trash.some(canSummon)
    );
  },
  onTurnEnd: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, '傀儡士の秘術', '捨札からコスト3以下のユニットを特殊召喚');
    const [target] = EffectHelper.random(owner.trash.filter(canSummon));
    if (target) await Effect.summon(stack, self, target);
  },
};
