import { Color } from '@/submodule/suit/constant/color';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-1-140 雷光纏いし炎の竜
export const effects: CardEffects = {
  // ■雷光纏いし炎の竜
  // あなたのユニットがフィールドに出た時、あなたのフィールドに赤属性ユニットがいる場合、対戦相手のユニットを1体選ぶ。それを手札に戻す。対戦相手の全てのユニットに2000ダメージを与える。
  checkDrive: stack =>
    stack.source === stack.processing.owner &&
    stack.processing.owner.field.some(unit => unit.catalog.color === Color.RED) &&
    EffectHelper.isUnitSelectable(stack.core, 'opponents', stack.processing.owner),
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '雷光纏いし炎の竜', '敵1体を手札に戻す\n敵全体に2000ダメージ');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit.owner === owner.opponent && !unit.leaving,
      '手札に戻すユニットを選択してください'
    );
    Effect.bounce(stack, stack.processing, target, 'hand');
    for (const unit of owner.opponent.field.filter(unit => !unit.leaving))
      Effect.damage(stack, stack.processing, unit, 2000);
  },
};
