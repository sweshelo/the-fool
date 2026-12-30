import { type Card, Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

const isCandidate = (card: Card): card is Unit =>
  EffectHelper.isUnit(card, true) &&
  card.catalog.cost <= 2 &&
  card.catalog.species?.includes('獣') === true;

// 2-3-046 威嚇行動
export const effects: CardEffects = {
  // ■威嚇行動
  // あなたの【獣】ユニットが破壊された時、あなたのデッキから進化ユニット以外のコスト2以下の【獣】ユニットをランダムで1体【特殊召喚】する。そうした場合、対戦相手の全てのユニットにターン終了時まで【攻撃禁止】を与える。
  checkBreak: stack =>
    stack.target instanceof Unit &&
    stack.target.owner === stack.processing.owner &&
    EffectHelper.presence(stack, stack.target) === 'leaving' &&
    stack.target.catalog.species?.includes('獣') === true &&
    stack.processing.owner.field.length < stack.core.room.rule.player.max.field &&
    stack.processing.owner.deck.some(isCandidate),
  onBreak: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(
      stack,
      '威嚇行動',
      'デッキからコスト2以下の【獣】を【特殊召喚】\n敵全体にターン終了時まで【攻撃禁止】を与える'
    );
    const [target] = EffectHelper.random(owner.deck.filter(isCandidate));
    if (!target || !(await Effect.summon(stack, stack.processing, target))) return;
    for (const unit of owner.opponent.field)
      Effect.keyword(stack, stack.processing, unit, '攻撃禁止', { event: 'turnEnd', count: 1 });
  },
};
