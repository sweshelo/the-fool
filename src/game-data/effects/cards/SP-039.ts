import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// SP-039 コロポックル
export const effects: CardEffects = {
  // 【不屈】
  // ■やれば出来る子だよっ！
  // このユニットが戦闘した時、戦闘中の相手ユニットよりこのユニットのBPが低い場合、ターン終了時までこのユニットのBPを+5000し、【貫通】を与える。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;

    await System.show(stack, '不屈', 'ターン終了時に行動権を回復');
    Effect.keyword(stack, self, self, '不屈');
  },

  onBattleSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const battle = EffectHelper.battleUnits(stack);
    if (!battle || battle.own.currentBP >= battle.opponent.currentBP) return;
    await System.show(stack, 'やれば出来る子だよっ！', 'BP+5000\n【貫通】を得る');
    Effect.modifyBP(stack, self, self, 5000, { event: 'turnEnd', count: 1 });
    Effect.keyword(stack, self, self, '貫通', { event: 'turnEnd', count: 1 });
  },
};
