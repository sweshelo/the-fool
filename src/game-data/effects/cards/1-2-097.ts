import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-2-097 リーダーシップ
export const effects: CardEffects = {
  // ■リーダーシップ
  // あなたのユニットが戦闘した時、ターン終了時まであなたの全てのユニットのBPを+2000する。
  checkBattle: stack => !!EffectHelper.battleUnits(stack),
  onBattle: async (stack: StackWithCard) => {
    await System.show(stack, 'リーダーシップ', '味方全体のBP+2000');
    for (const unit of stack.processing.owner.field) {
      Effect.modifyBP(stack, stack.processing, unit, 2000, { event: 'turnEnd', count: 1 });
    }
  },
};
