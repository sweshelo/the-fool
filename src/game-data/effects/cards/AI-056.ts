import type { CardEffects, StackWithCard } from '../schema/types';
import { Effect, System } from '..';
import { battlePair } from '../engine/festival';

// AI-056 背くらべ
// ■背くらべ
// あなたのユニットが戦闘した時、戦闘中のあなたのユニットのコストが戦闘中の対戦相手のユニットのコストより低い場合、戦闘終了時まで戦闘中のあなたのユニットのBPを+［コストの差×1000＋1000］する。
export const effects: CardEffects = {
  checkBattle: (stack: StackWithCard) => {
    const pair = battlePair(stack);
    return !!pair && pair.ally.catalog.cost < pair.enemy.catalog.cost;
  },
  onBattle: async (stack: StackWithCard) => {
    const self = stack.processing;
    const pair = battlePair(stack);
    if (!pair) return;
    const { ally, enemy } = pair;
    await System.show(stack, '背くらべ', 'BP+［コスト差×1000＋1000］');
    Effect.modifyBP(stack, self, ally, (enemy.catalog.cost - ally.catalog.cost + 1) * 1000, {
      event: '_postBattle',
      count: 1,
    });
  },
};
