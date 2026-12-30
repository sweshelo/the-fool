import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-250 パワーイズジャスティス
export const effects: CardEffects = {
  // ■パワーイズジャスティス
  // （このインターセプトは5回使用すると捨札にいく）
  // あなたのユニットが戦闘した時、それがアタック中だった場合、ターン終了時まで以下の効果を与える。
  // 対戦相手の手札の枚数が2枚以下の場合、それのBPを+1000する。
  // 対戦相手の手札の枚数が3枚以上の場合、それのBPを+3000する。
  checkBattle: stack => EffectHelper.battleUnits(stack)?.own === stack.source,
  onBattle: async (stack: StackWithCard) => {
    const battle = EffectHelper.battleUnits(stack);
    if (!battle) return;
    if (stack.processing.owner.opponent.hand.length <= 2) {
      await System.show(stack, 'パワーイズジャスティス', 'BP+1000');
      Effect.modifyBP(stack, stack.processing, battle.own, 1000, { event: 'turnEnd', count: 1 });
    } else {
      await System.show(stack, 'パワーイズジャスティス', 'BP+3000');
      Effect.modifyBP(stack, stack.processing, battle.own, 3000, { event: 'turnEnd', count: 1 });
    }
  },
};
