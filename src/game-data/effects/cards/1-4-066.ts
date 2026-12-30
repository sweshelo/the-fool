import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-066 荒廃に咲く希望
export const effects: CardEffects = {
  // ■荒廃に咲く希望
  // あなたのターン開始時、あなたのユニットを1体選ぶ。それの基本BPを+3000する。
  checkTurnStart: stack =>
    stack.source === stack.processing.owner &&
    EffectHelper.isUnitSelectable(stack.core, 'owns', stack.processing.owner),
  onTurnStart: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '荒廃に咲く希望', '基本BP+3000');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit.owner === owner && !unit.leaving,
      '基本BPを+3000するユニットを選択してください'
    );
    Effect.modifyBP(stack, stack.processing, target, 3000, { isBaseBP: true });
  },
};
