import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-2-033 アストロボール
export const effects: CardEffects = {
  // ■アストロボール
  // あなたのユニットが戦闘した時、あなたは手札のカードを1枚選んで捨てる。そうした場合、戦闘中のお互いのユニットを手札に戻す。
  checkBattle: stack =>
    stack.processing.owner.hand.length > 0 && EffectHelper.battleUnits(stack) !== undefined,
  onBattle: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    const units = EffectHelper.battleUnits(stack);
    if (!units) return;
    await System.show(
      stack,
      'アストロボール',
      '手札を1枚捨てる\n戦闘中のお互いのユニットを手札に戻す'
    );
    const [card] = await EffectHelper.selectCard(
      stack,
      owner,
      owner.hand,
      '捨てるカードを選択してください'
    );
    Effect.break(stack, self, card);
    Effect.bounce(stack, self, units.own, 'hand');
    Effect.bounce(stack, self, units.opponent, 'hand');
  },
};
