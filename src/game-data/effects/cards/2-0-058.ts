import { type Card, type Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

const ownTarget = (card: Card): card is Unit =>
  EffectHelper.isUnit(card, true) && card.catalog.cost <= 5;
const opponentTarget = (card: Card): card is Unit =>
  EffectHelper.isUnit(card, true) && card.catalog.cost <= 2;

// 2-0-058 待ち合わせ
export const effects: CardEffects = {
  // ■待ち合わせ
  // あなたのユニットがフィールドに出た時、お互いのフィールドのユニットがそれぞれ4体以下の場合、あなたの捨札にある進化ユニットカード以外のコスト5以下のユニットをランダムで1体【特殊召喚】する。対戦相手はデッキから進化ユニットカード以外のコスト2以下のユニットをランダムで1体【特殊召喚】する。この効果はお互い【特殊召喚】可能な場合に発動する。
  checkDrive: stack => {
    const owner = stack.processing.owner;
    return (
      stack.source === owner &&
      owner.field.length < stack.core.room.rule.player.max.field &&
      owner.opponent.field.length < stack.core.room.rule.player.max.field &&
      owner.trash.some(ownTarget) &&
      owner.opponent.deck.some(opponentTarget)
    );
  },
  onDrive: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    const [own] = EffectHelper.random(owner.trash.filter(ownTarget));
    const [opponent] = EffectHelper.random(owner.opponent.deck.filter(opponentTarget));
    if (!own || !opponent) return;

    await System.show(stack, '待ち合わせ', '自分は捨札から、相手はデッキから【特殊召喚】');
    await Effect.summon(stack, self, own);
    await Effect.summon(stack, self, opponent);
  },
};
