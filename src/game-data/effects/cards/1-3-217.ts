import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

export const effects: CardEffects = {
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (owner.opponent.hand.length > 2 || owner.hand.length < 2) return;

    await System.show(stack, '冷槍の引力', '手札を2枚捨てる\nカードを2枚引く');
    const cards = await EffectHelper.selectCard(
      stack,
      owner,
      owner.hand,
      '捨てるカードを2枚選択してください',
      2
    );
    if (cards.length !== 2) return;
    for (const card of cards) Effect.break(stack, self, card);
    EffectHelper.repeat(2, () => EffectTemplate.draw(owner, stack.core));
  },

  onAttackSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (owner.opponent.hand.length > 2 || owner.hand.length >= stack.core.room.rule.player.max.hand)
      return;

    const [target] = EffectHelper.random(owner.trash.filter(card => EffectHelper.isUnit(card)));
    if (!target) return;
    await System.show(stack, '冷槍の引力', '捨札からユニットを1枚手札に加える');
    Effect.move(stack, self, target, 'hand');
  },
};
