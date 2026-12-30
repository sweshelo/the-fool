import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '../..';
import { PermanentEffect } from '../../engine/permanent';
import type { CardEffects, StackWithCard } from '../../schema/types';

export function reinforcementSupporter(species: '天使' | '珍獣'): CardEffects {
  const supporter = `サポーター／${species}`;
  return {
    onDriveSelf: async (stack: StackWithCard<Unit>) => {
      const self = stack.processing;
      await System.show(
        stack,
        `援軍／${species}＆${supporter}`,
        `【${species}】ユニットを1枚引く\n味方の【${species}】のBP+1000`
      );
      const candidates = self.owner.deck.filter(
        card => card instanceof Unit && card.catalog.species?.includes(species)
      );
      for (const card of EffectHelper.random(candidates)) Effect.move(stack, self, card, 'hand');
    },

    fieldEffect: stack => {
      PermanentEffect.mount(stack.processing, {
        targets: ['owns'],
        effectCode: supporter,
        condition: card => card.catalog.species?.includes(species),
        effect: (unit, source) => {
          if (unit instanceof Unit)
            Effect.modifyBP(stack, stack.processing, unit, 1000, { source });
        },
      });
    },
  };
}
