import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-143 電磁パルス兵器
export const effects: CardEffects = {
  // ■電磁パルス兵器
  // あなたのユニットが戦闘した時、対戦相手の全てのユニットの基本BPを-2000する。
  checkBattle: stack => !!EffectHelper.battleUnits(stack),
  onBattle: async (stack: StackWithCard) => {
    await System.show(stack, '電磁パルス兵器', '敵全体の基本BP-2000');
    for (const unit of stack.processing.owner.opponent.field) {
      Effect.modifyBP(stack, stack.processing, unit, -2000, { isBaseBP: true });
    }
  },
};
