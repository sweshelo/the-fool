import { type Card, type Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

const canSummon = (card: Card): card is Unit =>
  EffectHelper.isUnit(card, true) && card.catalog.cost <= 2;

// PR-107 篤き魂・太史慈
export const effects: CardEffects = {
  // ■篤き魂・太史慈
  // あなたがプレイヤーアタックを受けた時、あなたのフィールドのユニットが4体以下の場合、あなたの捨札にある進化ユニットカード以外のコスト2以下のユニットをランダムで1体【特殊召喚】する。
  checkPlayerAttack: stack => {
    const owner = stack.processing.owner;
    return (
      stack.target === owner &&
      owner.field.length < stack.core.room.rule.player.max.field &&
      owner.trash.some(canSummon)
    );
  },
  onPlayerAttack: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, '篤き魂・太史慈', '捨札からコスト2以下のユニットを特殊召喚');
    const [target] = EffectHelper.random(owner.trash.filter(canSummon));
    if (target) await Effect.summon(stack, self, target);
  },
};
