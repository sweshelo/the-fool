import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-363 気ままな一人旅
export const effects: CardEffects = {
  // ■気ままな一人旅
  // あなたのユニットが戦闘した時、あなたのフィールドにユニットが1体の場合、それの基本BPを+5000する。
  checkBattle: stack =>
    !!EffectHelper.battleUnits(stack) && stack.processing.owner.field.length === 1,
  onBattle: async (stack: StackWithCard) => {
    const battle = EffectHelper.battleUnits(stack);
    if (!battle) return;

    await System.show(stack, '気ままな一人旅', '基本BP+5000');
    Effect.modifyBP(stack, stack.processing, battle.own, 5000, { isBaseBP: true });
  },
};
