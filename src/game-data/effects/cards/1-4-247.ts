import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-247 富の対価
export const effects: CardEffects = {
  // ■富の対価
  // あなたのユニットがフィールドに出た時、対戦相手のユニットを1体選ぶ。それに［対戦相手の手札の枚数×1000］ダメージを与える。
  checkDrive: stack =>
    stack.source === stack.processing.owner &&
    stack.processing.owner.opponent.hand.length > 0 &&
    EffectHelper.isUnitSelectable(stack.core, 'opponents', stack.processing.owner),
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '富の対価', '[相手の手札枚数×1000]ダメージ');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit.owner === owner.opponent && !unit.leaving,
      'ダメージを与えるユニットを選択してください'
    );
    Effect.damage(stack, stack.processing, target, owner.opponent.hand.length * 1000);
  },
};
