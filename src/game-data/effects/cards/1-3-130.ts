import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-130 悠久の大地
export const effects: CardEffects = {
  // ■悠久の大地
  // （このインターセプトは5回使用すると捨札にいく）
  // あなたのユニットが戦闘した時、ターン終了時まで戦闘中の相手ユニットのBPを-1000する。
  checkBattle: stack => !!EffectHelper.battleUnits(stack),
  onBattle: async (stack: StackWithCard) => {
    const battle = EffectHelper.battleUnits(stack);
    if (!battle) return;
    await System.show(stack, '悠久の大地', '戦闘中の相手ユニットのBP-1000');
    Effect.modifyBP(stack, stack.processing, battle.opponent, -1000, {
      event: 'turnEnd',
      count: 1,
    });
  },
};
