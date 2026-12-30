import { type Card, Unit } from '@/package/core/class/card';
import { Color } from '@/submodule/suit/constant/color';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

const isCandidate = (card: Card): card is Unit =>
  EffectHelper.isUnit(card, true) && card.catalog.cost <= 3 && card.catalog.color === Color.GREEN;

// 1-4-267 叩き上げの執念
export const effects: CardEffects = {
  // ■叩き上げの執念
  // あなたのユニットが戦闘に勝利した時、あなたのフィールドのユニットが4体以下の場合、あなたのデッキから進化ユニットカード以外のコスト3以下の緑属性ユニットをランダムで1体【特殊召喚】する。
  checkWin: stack =>
    stack.target instanceof Unit &&
    stack.target.owner === stack.processing.owner &&
    stack.processing.owner.field.length <= 4 &&
    stack.processing.owner.deck.some(isCandidate),
  onWin: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(
      stack,
      '叩き上げの執念',
      'デッキからコスト3以下の緑属性ユニットを【特殊召喚】'
    );
    const [target] = EffectHelper.random(owner.deck.filter(isCandidate));
    if (target) await Effect.summon(stack, stack.processing, target);
  },
};
