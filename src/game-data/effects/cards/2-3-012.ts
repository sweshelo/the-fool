import { type Card, type Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

const canSummon = (card: Card): card is Unit =>
  EffectHelper.isUnit(card, true) &&
  card.catalog.cost <= 2 &&
  card.catalog.species?.includes('不死') === true;

// 2-3-012 冥奏のコルデ
export const effects: CardEffects = {
  // ■不死者の冥奏曲
  // このユニットがフィールドに出た時、あなたの捨札にある進化ユニット以外のコスト2以下の【不死】ユニットをランダムで1体【特殊召喚】する。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (owner.field.length >= stack.core.room.rule.player.max.field) return;
    const [target] = EffectHelper.random(owner.trash.filter(canSummon));
    if (!target) return;

    await System.show(stack, '不死者の冥奏曲', '捨札からコスト2以下の【不死】を【特殊召喚】');
    await Effect.summon(stack, self, target);
  },
};
