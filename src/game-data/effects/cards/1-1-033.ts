import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-1-033 ライトシールド
export const effects: CardEffects = {
  // ■ライトシールド
  // あなたのユニットが戦闘した時、それがブロック中だった場合、ターン終了時までそれのBPを+3000する。
  checkBattle: stack => !!stack.target && EffectHelper.battleUnits(stack)?.own === stack.target,
  onBattle: async (stack: StackWithCard) => {
    const self = stack.processing;
    const battle = EffectHelper.battleUnits(stack);
    if (!battle) return;

    await System.show(stack, 'ライトシールド', 'BP+3000');
    Effect.modifyBP(stack, self, battle.own, 3000, { event: 'turnEnd', count: 1 });
  },
};
