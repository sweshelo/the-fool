import type { Card, Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

const isCandidate = (card: Card): card is Unit =>
  EffectHelper.isUnit(card, true) &&
  card.catalog.cost <= 3 &&
  card.catalog.species?.includes('戦士') === true;

// 2-3-141 全軍突撃
export const effects: CardEffects = {
  // ■全軍突撃
  // あなたのユニットが戦闘した時、ターン終了時まであなたの全ての【戦士】ユニットのBPを+3000する。
  // 対戦相手のターン終了時、あなたのフィールドにユニットが4体以下で、あなたのフィールドに【戦士】ユニットがいる場合、あなたのデッキからコスト3以下の【戦士】ユニットをランダムで1体【特殊召喚】する。
  checkBattle: stack =>
    !!EffectHelper.battleUnits(stack) &&
    stack.processing.owner.field.some(unit => unit.catalog.species?.includes('戦士')),
  onBattle: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '全軍突撃', '味方の【戦士】のBP+3000');
    for (const unit of owner.field.filter(unit => unit.catalog.species?.includes('戦士')))
      Effect.modifyBP(stack, stack.processing, unit, 3000, { event: 'turnEnd', count: 1 });
  },

  checkTurnEnd: stack =>
    stack.source === stack.processing.owner.opponent &&
    stack.processing.owner.field.length <= 4 &&
    stack.processing.owner.field.some(unit => unit.catalog.species?.includes('戦士')) &&
    stack.processing.owner.deck.some(isCandidate),
  onTurnEnd: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '全軍突撃', 'デッキからコスト3以下の【戦士】を【特殊召喚】');
    const [target] = EffectHelper.random(owner.deck.filter(isCandidate));
    if (target) await Effect.summon(stack, stack.processing, target);
  },
};
