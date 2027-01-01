import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-010 不知火玖式
export const effects: CardEffects = {
  // ■黄陽剣
  // このユニットが戦闘した時、戦闘中の相手ユニットを対戦相手の手札に戻す。このユニットの行動権を消費する。
  onBattleSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const battle = EffectHelper.battleUnits(stack);
    if (!battle) return;
    await System.show(stack, '黄陽剣', '戦闘中の相手ユニットを手札に戻す\n自身の行動権を消費');
    Effect.bounce(stack, self, battle.opponent, 'hand');
    Effect.activate(stack, self, self, false);
  },
};
