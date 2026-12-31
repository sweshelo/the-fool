import { type Card, type Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

const canSummon = (card: Card): card is Unit =>
  EffectHelper.isUnit(card, true) &&
  card.catalog.cost <= 3 &&
  card.catalog.species?.includes('獣') === true;

// 1-3-106 ハシビロ皇
export const effects: CardEffects = {
  // ■獣の愉快な仲間たち
  // あなたがプレイヤーアタックを受けた時、あなたのフィールドのユニットが4体以下の場合、あなたの捨札にある進化ユニットカード以外のコスト3以下の【獣】ユニットをランダムで1体【特殊召喚】する。
  onPlayerAttack: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (stack.target !== owner || owner.field.length >= stack.core.room.rule.player.max.field)
      return;
    const [target] = EffectHelper.random(owner.trash.filter(canSummon));
    if (!target) return;

    await System.show(stack, '獣の愉快な仲間たち', '捨札からコスト3以下の【獣】を【特殊召喚】');
    await Effect.summon(stack, self, target);
  },
};
