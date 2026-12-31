import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-070 戦友との約束
export const effects: CardEffects = {
  // ■戦友との約束
  // あなたのユニットが戦闘した時、ターン終了時までそれのBPを+［あなたの受けているライフダメージ×1000］する。
  checkBattle: stack => {
    const owner = stack.processing.owner;
    return !!EffectHelper.battleUnits(stack) && owner.life.current < owner.life.max;
  },
  onBattle: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    const battle = EffectHelper.battleUnits(stack);
    if (!battle) return;

    await System.show(stack, '戦友との約束', 'BP+[ライフダメージ×1000]');
    Effect.modifyBP(stack, self, battle.own, (owner.life.max - owner.life.current) * 1000, {
      event: 'turnEnd',
      count: 1,
    });
  },
};
