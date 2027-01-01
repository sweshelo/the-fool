import type { CardEffects, StackWithCard } from '../schema/types';
import { Effect, EffectHelper, System } from '..';

// AI-056 背くらべ
// ■背くらべ
// あなたのユニットが戦闘した時、戦闘中のあなたのユニットのコストが戦闘中の対戦相手のユニットのコストより低い場合、戦闘終了時まで戦闘中のあなたのユニットのBPを+［コストの差×1000＋1000］する。
export const effects: CardEffects = {
  checkBattle: (stack: StackWithCard) => {
    const pair = EffectHelper.battleUnits(stack);
    return !!pair && pair.own.catalog.cost < pair.opponent.catalog.cost;
  },
  onBattle: async (stack: StackWithCard) => {
    const self = stack.processing;
    const pair = EffectHelper.battleUnits(stack);
    if (!pair) return;
    const { own, opponent } = pair;
    await System.show(stack, '背くらべ', 'BP+[コスト差×1000＋1000]');
    Effect.modifyBP(stack, self, own, (opponent.catalog.cost - own.catalog.cost + 1) * 1000, {
      event: '_postBattle',
      count: 1,
    });
  },
};
