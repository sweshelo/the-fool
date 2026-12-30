import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-121 自宅待機
export const effects: CardEffects = {
  // ■自宅待機
  // あなたのユニットがフィールドに出た時、対戦相手のライフが7以下の場合、対戦相手のユニットを1体選ぶ。それを対戦相手の手札に戻す。対戦相手のライフを+1する。
  checkDrive: stack =>
    stack.source === stack.processing.owner &&
    stack.processing.owner.opponent.life.current <= 7 &&
    EffectHelper.isUnitSelectable(stack.core, 'opponents', stack.processing.owner),
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '自宅待機', '敵1体を手札に戻す\n相手のライフ+1');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit.owner === owner.opponent && !unit.leaving,
      '手札に戻すユニットを選択してください'
    );
    Effect.bounce(stack, stack.processing, target, 'hand');
    Effect.modifyLife(stack, stack.processing, owner.opponent, 1);
  },
};
