import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-054 ベーシック・キャノン
export const effects: CardEffects = {
  // ■ベーシック・キャノン
  // あなたのユニットがフィールドに出た時、対戦相手のユニットを1体選ぶ。それに1000ダメージを与える。
  checkDrive: stack => {
    const owner = stack.processing.owner;
    return stack.source === owner && EffectHelper.isUnitSelectable(stack.core, 'opponents', owner);
  },
  onDrive: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, 'ベーシック・キャノン', '1000ダメージ');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      'opponents',
      'ダメージを与えるユニットを選択してください'
    );
    Effect.damage(stack, self, target, 1000);
  },
};
