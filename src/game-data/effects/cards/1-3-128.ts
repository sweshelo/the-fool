import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-128 永遠の光
export const effects: CardEffects = {
  // ■永遠の光
  // （このインターセプトは5回使用すると捨札にいく）
  // あなたのユニットがフィールドに出た時、対戦相手のユニットを1体選ぶ。それの行動権を消費する。
  checkDrive: stack =>
    stack.source === stack.processing.owner &&
    EffectHelper.isUnitSelectable(stack.core, 'opponents', stack.processing.owner),
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '永遠の光', '敵1体の行動権を消費');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit.owner === owner.opponent && !unit.leaving,
      '行動権を消費するユニットを選択してください'
    );
    Effect.activate(stack, stack.processing, target, false);
  },
};
