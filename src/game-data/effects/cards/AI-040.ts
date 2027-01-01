import type { CardEffects, StackWithCard } from '../schema/types';
import { Effect, EffectHelper, System } from '..';

// AI-040 巨木の年輪
// ■巨木の年輪
// あなたのユニットが戦闘した時、戦闘中のあなたのユニットの基本BPが10000以上の場合、戦闘中の対戦相手のユニットの基本BPを-5000する。そうでない場合、戦闘終了時まで戦闘中のあなたのユニットのBPを+4000する。
export const effects: CardEffects = {
  checkBattle: (stack: StackWithCard) => {
    return !!EffectHelper.battleUnits(stack);
  },
  onBattle: async (stack: StackWithCard) => {
    const self = stack.processing;
    const pair = EffectHelper.battleUnits(stack);
    if (!pair) return;
    const { own, opponent } = pair;
    switch (own.bp >= 10000) {
      case true:
        await System.show(stack, '巨木の年輪', '敵ユニットの基本BP-5000');
        Effect.modifyBP(stack, self, opponent, -5000, { isBaseBP: true });
        break;
      case false:
        await System.show(stack, '巨木の年輪', '戦闘終了時までBP+4000');
        Effect.modifyBP(stack, self, own, 4000, { event: '_postBattle', count: 1 });
        break;
    }
  },
};
