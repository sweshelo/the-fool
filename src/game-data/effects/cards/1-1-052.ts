import { Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

export const effects: CardEffects = {
  async onBattleSelf(stack: StackWithCard<Unit>) {
    const self = stack.processing;
    const owner = self.owner;
    const enemy = stack.source === self ? stack.target : stack.source;
    if (!(enemy instanceof Unit) || enemy.owner === owner || enemy.lv < 2) return;
    await System.show(stack, '狂乱の宴', '戦闘相手を破壊');
    Effect.break(stack, self, enemy);
  },
};
