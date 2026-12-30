import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-127 無限の炎
export const effects: CardEffects = {
  // ■無限の炎
  // （このインターセプトは5回使用すると捨札にいく）
  // あなたのユニットがフィールドに出た時、対戦相手のユニットを1体選ぶ。それに1000ダメージを与える。
  checkDrive: stack =>
    stack.source === stack.processing.owner &&
    EffectHelper.isUnitSelectable(stack.core, 'opponents', stack.processing.owner),
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '無限の炎', '敵1体に1000ダメージ');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit.owner === owner.opponent && !unit.leaving,
      'ダメージを与えるユニットを選択してください'
    );
    Effect.damage(stack, stack.processing, target, 1000);
  },
};
