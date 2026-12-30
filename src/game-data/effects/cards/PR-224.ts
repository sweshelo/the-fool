import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

const candidates = (unit: Unit) => {
  const { cost, species } = unit.catalog;
  return unit.owner.deck.filter(
    (card): card is Unit =>
      EffectHelper.isUnit(card, true) &&
      card.catalog.cost <= cost &&
      card.catalog.species?.some(kind => species?.includes(kind)) === true
  );
};

// PR-224 託された魂
export const effects: CardEffects = {
  // ■託された魂
  // あなたのユニットが戦闘によって破壊された時、破壊されたユニットのコスト以下で同じ種族のユニットをあなたのデッキからランダムで1体【特殊召喚】する。
  checkBreak: stack =>
    stack.target instanceof Unit &&
    stack.target.owner === stack.processing.owner &&
    EffectHelper.presence(stack, stack.target) === 'leaving' &&
    stack.option?.type === 'break' &&
    stack.option.cause === 'battle' &&
    stack.processing.owner.field.length < stack.core.room.rule.player.max.field &&
    candidates(stack.target).length > 0,
  onBreak: async (stack: StackWithCard) => {
    if (!(stack.target instanceof Unit)) return;
    await System.show(
      stack,
      '託された魂',
      '破壊された味方と同じ種族でそのコスト以下のユニットを【特殊召喚】'
    );
    const [target] = EffectHelper.random(candidates(stack.target));
    if (target) await Effect.summon(stack, stack.processing, target);
  },
};
