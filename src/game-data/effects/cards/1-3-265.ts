import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-265 養分補給
export const effects: CardEffects = {
  // ■養分補給
  // あなたのユニットがフィールドに出た時、あなたのユニットを1体選ぶ。それの基本BPを-2000する。あなたのユニットを1体選ぶ。それの基本BPを+3000する。
  checkDrive: stack =>
    stack.source === stack.processing.owner &&
    EffectHelper.isUnitSelectable(stack.core, 'owns', stack.processing.owner),
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '養分補給', '味方1体の基本BP-2000\n味方1体の基本BP+3000');
    const [lower] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit.owner === owner && !unit.leaving,
      '基本BPを-2000するユニットを選択してください'
    );
    Effect.modifyBP(stack, stack.processing, lower, -2000, { isBaseBP: true });
    if (!EffectHelper.isUnitSelectable(stack.core, 'owns', owner)) return;
    const [raise] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit.owner === owner && !unit.leaving,
      '基本BPを+3000するユニットを選択してください'
    );
    Effect.modifyBP(stack, stack.processing, raise, 3000, { isBaseBP: true });
  },
};
