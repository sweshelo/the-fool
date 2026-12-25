import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

export const effects: CardEffects = {
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    if ((self.owner.purple ?? 0) < 1) return;
    await System.show(stack, '急速侵略', '【スピードムーブ】を得る');
    Effect.speedMove(stack, self);
  },

  onAttackSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    if ((self.owner.purple ?? 0) < 3) return;

    const [card] = EffectHelper.random(self.owner.opponent.trigger);
    await EffectHelper.combine(stack, [
      {
        title: '電撃奪取',
        description: 'ターン終了時まで【貫通】を得る',
        effect: () => Effect.keyword(stack, self, self, '貫通', { event: 'turnEnd', count: 1 }),
      },
      {
        title: '電撃奪取',
        description: '相手のトリガーゾーンのカードを1枚破壊',
        condition: !!card,
        effect: () => card && Effect.break(stack, self, card),
      },
    ]);
  },

  onPlayerAttackSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    if ((self.owner.purple ?? 0) < 5) return;
    await System.show(stack, '再襲準備', 'CP+1\nカードを1枚引く');
    Effect.modifyCP(stack, self, self.owner, 1);
    EffectTemplate.draw(self.owner, stack.core);
  },
};
