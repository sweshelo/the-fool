import type { Unit } from '@/package/core/class/card';
import { Parry } from '@/package/core/class/parry';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-107 フィフティニー
export const effects: CardEffects = {
  // ■戒めの矢
  // このユニットが戦闘した時、ターン終了時までこのユニットのBPを+2000する。この効果が発動した時、戦闘終了時までお互いのプレイヤーは全ての効果を発動できない。
  onBattleSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    await System.show(stack, '戒めの矢', 'BP+2000\n全ての効果を発動できない');
    Effect.modifyBP(stack, self, self, 2000, { event: 'turnEnd', count: 1 });
    throw new Parry(self);
  },
};
