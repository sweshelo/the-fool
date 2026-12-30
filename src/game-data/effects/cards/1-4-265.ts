import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-265 呉越同舟
export const effects: CardEffects = {
  // ■呉越同舟
  // あなたのユニットが戦闘した時、ターン終了時までそれのBPを+［あなたのフィールドのユニットの種族数×1500］する。
  checkBattle: stack => !!EffectHelper.battleUnits(stack),
  onBattle: async (stack: StackWithCard) => {
    const battle = EffectHelper.battleUnits(stack);
    if (!battle) return;

    await System.show(stack, '呉越同舟', 'BP+[種族数×1500]');
    const species = new Set(
      stack.processing.owner.field.flatMap(unit => unit.catalog.species ?? [])
    );
    Effect.modifyBP(stack, stack.processing, battle.own, species.size * 1500, {
      event: 'turnEnd',
      count: 1,
    });
  },
};
