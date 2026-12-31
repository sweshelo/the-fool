import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-1-094 龍の咆哮
export const effects: CardEffects = {
  // ■龍の咆哮
  // あなたの【ドラゴン】ユニットが戦闘した時、ターン終了時までそれのBPを+5000する。
  checkBattle: stack =>
    EffectHelper.battleUnits(stack)?.own.catalog.species?.includes('ドラゴン') === true,
  onBattle: async (stack: StackWithCard) => {
    const self = stack.processing;
    const battle = EffectHelper.battleUnits(stack);
    if (!battle) return;

    await System.show(stack, '龍の咆哮', 'BP+5000');
    Effect.modifyBP(stack, self, battle.own, 5000, { event: 'turnEnd', count: 1 });
  },
};
