import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-2-139 死の焦熱空間
export const effects: CardEffects = {
  // ■死の焦熱空間
  // あなたのユニットがフィールドに出た時、対戦相手のトリガーゾーンにカードがない場合、対戦相手のユニットを1体選ぶ。それに6000ダメージを与える。
  checkDrive: stack => {
    const owner = stack.processing.owner;
    return (
      stack.source === owner &&
      owner.opponent.trigger.length === 0 &&
      EffectHelper.isUnitSelectable(stack.core, 'opponents', owner)
    );
  },
  onDrive: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, '死の焦熱空間', '相手ユニットに6000ダメージ');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      'opponents',
      'ダメージを与えるユニットを選択してください'
    );
    Effect.damage(stack, self, target, 6000);
  },
};
