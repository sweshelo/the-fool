import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-081 悪の覚醒
export const effects: CardEffects = {
  // ■悪の覚醒
  // あなたのユニットが戦闘した時、それがアタック中だった場合、ターン終了時までそれのBPを+3000する。
  checkBattle: stack => EffectHelper.battleUnits(stack)?.own === stack.source,
  onBattle: async (stack: StackWithCard) => {
    const self = stack.processing;
    const battle = EffectHelper.battleUnits(stack);
    if (!battle) return;

    await System.show(stack, '悪の覚醒', 'BP+3000');
    Effect.modifyBP(stack, self, battle.own, 3000, { event: 'turnEnd', count: 1 });
  },
};
