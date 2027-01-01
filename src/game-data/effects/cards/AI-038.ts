import type { CardEffects, StackWithCard } from '../schema/types';
import { Effect, EffectHelper, System } from '..';

// AI-038 葉っぱの勲章
// ■葉っぱの勲章
// あなたのユニットが戦闘した時、それの基本BPを+1000する。それのコストが2以下の場合、代わりに基本BPを+3000する。
export const effects: CardEffects = {
  checkBattle: (stack: StackWithCard) => {
    return !!EffectHelper.battleUnits(stack);
  },
  onBattle: async (stack: StackWithCard) => {
    const self = stack.processing;
    const pair = EffectHelper.battleUnits(stack);
    if (!pair) return;
    const { own } = pair;
    const value = own.catalog.cost <= 2 ? 3000 : 1000;
    await System.show(stack, '葉っぱの勲章', '基本BP+' + value);
    Effect.modifyBP(stack, self, own, value, { isBaseBP: true });
  },
};
