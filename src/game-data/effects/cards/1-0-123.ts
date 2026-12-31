import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-123 セコンド
export const effects: CardEffects = {
  // ■セコンド
  // あなたのユニットが戦闘した時、あなたのフィールドに2体以上ユニットがいる場合、ターン終了時までそれのBPを+3000する。
  checkBattle: stack =>
    !!EffectHelper.battleUnits(stack) && stack.processing.owner.field.length >= 2,
  onBattle: async (stack: StackWithCard) => {
    const self = stack.processing;
    const battle = EffectHelper.battleUnits(stack);
    if (!battle) return;

    await System.show(stack, 'セコンド', 'BP+3000');
    Effect.modifyBP(stack, self, battle.own, 3000, { event: 'turnEnd', count: 1 });
  },
};
