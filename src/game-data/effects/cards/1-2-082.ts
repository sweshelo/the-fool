import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-2-082 ハードフレイム
export const effects: CardEffects = {
  // ■ハードフレイム
  // あなたのユニットがフィールドに出た時、対戦相手のレベル1以下のユニットを1体選ぶ。それに8000ダメージを与える。
  checkDrive: stack =>
    stack.source === stack.processing.owner &&
    EffectHelper.isUnitSelectable(
      stack.core,
      unit => unit.owner === stack.processing.owner.opponent && !unit.leaving && unit.lv <= 1,
      stack.processing.owner
    ),
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, 'ハードフレイム', 'レベル1以下の敵1体に8000ダメージ');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit.owner === owner.opponent && !unit.leaving && unit.lv <= 1,
      '8000ダメージを与えるユニットを選択してください'
    );
    Effect.damage(stack, stack.processing, target, 8000);
  },
};
