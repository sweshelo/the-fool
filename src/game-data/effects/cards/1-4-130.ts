import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-130 狂気の決闘場
export const effects: CardEffects = {
  // ■狂気の決闘場
  // あなたのユニットがアタックした時、あなたのユニットと対戦相手のユニットをそれぞれ1体ずつ選ぶ。それらに【強制防御】を与える。
  checkAttack: stack => {
    const owner = stack.processing.owner;
    return (
      stack.source === owner &&
      EffectHelper.isUnitSelectable(stack.core, 'owns', owner) &&
      EffectHelper.isUnitSelectable(stack.core, 'opponents', owner)
    );
  },
  onAttack: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, '狂気の決闘場', 'お互いのユニット1体ずつに【強制防御】を付与');
    const [own] = await EffectHelper.pickUnit(
      stack,
      owner,
      'owns',
      '【強制防御】を与える自ユニットを選択してください'
    );
    const [opponent] = await EffectHelper.pickUnit(
      stack,
      owner,
      'opponents',
      '【強制防御】を与える相手ユニットを選択してください'
    );
    Effect.keyword(stack, self, own, '強制防御');
    Effect.keyword(stack, self, opponent, '強制防御');
  },
};
