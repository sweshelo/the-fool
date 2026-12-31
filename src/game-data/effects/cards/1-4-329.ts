import { Effect, EffectHelper, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-329 兵糧攻め
export const effects: CardEffects = {
  // ■兵糧攻め
  // あなたのユニットがフィールドに出た時、対戦相手の手札が2枚以上の場合、対戦相手は自分の手札を2枚選んで捨てる。そうした場合、対戦相手はカードを1枚引く。
  checkDrive: stack => {
    const owner = stack.processing.owner;
    return stack.source === owner && owner.opponent.hand.length >= 2;
  },
  onDrive: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    const opponent = owner.opponent;
    await System.show(stack, '兵糧攻め', '相手は手札を2枚捨て、カードを1枚引く');
    const cards = await EffectHelper.selectCard(
      stack,
      opponent,
      opponent.hand,
      '捨てるカードを選択してください',
      2
    );
    if (cards.length !== 2) return;
    for (const card of cards) Effect.break(stack, self, card);
    EffectTemplate.draw(opponent, stack.core);
  },
};
