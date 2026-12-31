import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-066 開戦指示
export const effects: CardEffects = {
  // ■開戦指示
  // あなたのユニットが戦闘した時、ターン終了時まで、あなたの全てのユニットのBPを+1000する。
  checkBattle: stack => !!EffectHelper.battleUnits(stack),
  onBattle: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, '開戦指示', '味方全体のBP+1000');
    owner.field.forEach(unit =>
      Effect.modifyBP(stack, self, unit, 1000, { event: 'turnEnd', count: 1 })
    );
  },
};
