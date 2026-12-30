import type { Unit } from '@/package/core/class/card';
import { EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

export const effects: CardEffects = {
  async onBreakSelf(stack: StackWithCard<Unit>) {
    const self = stack.processing;
    const owner = self.owner;
    if (!owner.trash.length) return;
    await System.show(stack, '神託の転生', '捨札から1枚選んで回収');
    await EffectTemplate.revive(stack, 1);
  },
};
