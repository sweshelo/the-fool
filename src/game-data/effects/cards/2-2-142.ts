import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-2-142 邪を映す水鏡
export const effects: CardEffects = {
  // ■邪を映す水鏡
  // （このインターセプトは5回使用すると捨札にいく）
  // 対戦相手のユニットがアタックした時、対戦相手の手札が2枚以上ある場合、対戦相手は自分の手札を1枚選んで捨てる。
  checkAttack: stack =>
    stack.source === stack.processing.owner.opponent &&
    stack.processing.owner.opponent.hand.length >= 2,
  onAttack: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '邪を映す水鏡', '相手は手札を1枚選んで捨てる');
    const opponent = owner.opponent;
    const [target] = await EffectHelper.selectCard(
      stack,
      opponent,
      opponent.hand,
      '捨てるカードを選択してください'
    );
    Effect.break(stack, stack.processing, target);
  },
};
