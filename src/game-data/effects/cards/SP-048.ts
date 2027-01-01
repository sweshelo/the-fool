import { Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

export const effects: CardEffects = {
  async onDriveSelf(stack: StackWithCard<Unit>) {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, '不屈', '【不屈】を得る');
    Effect.keyword(stack, self, self, '不屈');
    await System.show(stack, '甘美なる指令', '味方全体に【貫通】を付与');
    for (const unit of owner.field) Effect.keyword(stack, self, unit, '貫通');
  },
  async onWin(stack: StackWithCard<Unit>) {
    const self = stack.processing;
    const owner = self.owner;
    const winner = stack.target;
    if (!(winner instanceof Unit) || winner.owner !== owner || owner.cp.current < 1) return;
    await System.show(stack, '服従の印', 'CP-1、勝利したユニットの行動権を回復');
    Effect.modifyCP(stack, self, owner, -1);
    Effect.activate(stack, self, winner, true);
  },
};
