import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-067 一騎打ち
export const effects: CardEffects = {
  // ■一騎打ち
  // あなたのユニットが戦闘した時、それの基本BPを+1000する。
  checkBattle: stack => !!EffectHelper.battleUnits(stack),
  onBattle: async (stack: StackWithCard) => {
    const self = stack.processing;
    const battle = EffectHelper.battleUnits(stack);
    if (!battle) return;

    await System.show(stack, '一騎打ち', '基本BP+1000');
    Effect.modifyBP(stack, self, battle.own, 1000, { isBaseBP: true });
  },
};
