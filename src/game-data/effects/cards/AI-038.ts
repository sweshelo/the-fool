import type { CardEffects, StackWithCard } from '../schema/types';
import { Effect, System } from '..';
import { battlePair } from '../engine/festival';

// AI-038 葉っぱの勲章
// ■葉っぱの勲章
// あなたのユニットが戦闘した時、それの基本BPを+1000する。それのコストが2以下の場合、代わりに基本BPを+2000する。
export const effects: CardEffects = {
  checkBattle: (stack: StackWithCard) => {
    return !!battlePair(stack);
  },
  onBattle: async (stack: StackWithCard) => {
    const self = stack.processing;
    const pair = battlePair(stack);
    if (!pair) return;
    const { ally } = pair;
    await System.show(stack, '葉っぱの勲章', '基本BP+1000、コスト2以下なら+2000');
    Effect.modifyBP(stack, self, ally, ally.catalog.cost <= 2 ? 2000 : 1000, { isBaseBP: true });
  },
};
