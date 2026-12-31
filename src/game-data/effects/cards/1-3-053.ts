import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-053 ブレイジングツイスター
export const effects: CardEffects = {
  // ■ブレイジングツイスター
  // あなたのユニットがアタックした時、対戦相手のトリガーゾーンにカードがない場合、対戦相手のユニットを1体選ぶ。それに4000ダメージを与える。
  checkAttack: stack => {
    const owner = stack.processing.owner;
    return (
      stack.source === owner &&
      owner.opponent.trigger.length === 0 &&
      EffectHelper.isUnitSelectable(stack.core, 'opponents', owner)
    );
  },
  onAttack: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, 'ブレイジングツイスター', '相手ユニットに4000ダメージ');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      'opponents',
      'ダメージを与えるユニットを選択してください'
    );
    Effect.damage(stack, self, target, 4000);
  },
};
