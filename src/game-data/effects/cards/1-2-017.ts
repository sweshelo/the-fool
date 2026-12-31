import { type Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-2-017 ストラグラー
export const effects: CardEffects = {
  // ■怨念の刃
  // このユニットが戦闘した時、ターン終了時までこのユニットのBPを+［あなたの捨札の数×100］する。
  onBattleSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const bonus = owner.trash.length * 100;
    if (!bonus) return;

    await System.show(stack, '怨念の刃', `BP+${bonus}`);
    Effect.modifyBP(stack, self, self, bonus, { event: 'turnEnd', count: 1 });
  },
};
