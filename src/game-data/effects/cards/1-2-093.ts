import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-2-093 魔導壁
export const effects: CardEffects = {
  // ■魔導壁
  // あなたのユニットが戦闘した時、戦闘終了時までそれに【不滅】を与える。
  checkBattle: stack => !!EffectHelper.battleUnits(stack),
  onBattle: async (stack: StackWithCard) => {
    const self = stack.processing;
    const units = EffectHelper.battleUnits(stack);
    if (!units) return;
    await System.show(stack, '魔導壁', '【不滅】を与える');
    Effect.keyword(stack, self, units.own, '不滅', { event: '_postBattle', count: 1 });
  },
};
