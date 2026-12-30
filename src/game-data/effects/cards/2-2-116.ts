import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-2-116 爆撃獣カーバンくん
export const effects: CardEffects = {
  // ■犠牲ファイヤー！
  // あなたのユニットが戦闘した時、そのユニットが戦闘中の相手ユニットよりBPが低い場合、このユニットを破壊する。そうした場合、ターン終了時まで戦闘中の相手ユニットのBPを1／2にする。
  onBattle: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    if (self.leaving) return;
    const battle = EffectHelper.battleUnits(stack);
    if (!battle || battle.own.currentBP >= battle.opponent.currentBP) return;
    await System.show(stack, '犠牲ファイヤー！', '自身を破壊\n戦闘相手のBPを1/2に');
    Effect.break(stack, self, self);
    Effect.modifyBP(stack, self, battle.opponent, -battle.opponent.currentBP / 2, {
      event: 'turnEnd',
      count: 1,
    });
  },
};
