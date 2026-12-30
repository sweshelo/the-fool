import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-069 目覚める巨兵
export const effects: CardEffects = {
  // ■目覚める巨兵
  // 対戦相手のターン開始時、あなたのユニットを1体選ぶ。ターン終了までそれのBPを+8000する。
  checkTurnStart: stack =>
    stack.source === stack.processing.owner.opponent &&
    EffectHelper.isUnitSelectable(stack.core, 'owns', stack.processing.owner),
  onTurnStart: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '目覚める巨兵', 'BP+8000');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit.owner === owner && !unit.leaving,
      'BPを+8000するユニットを選択してください'
    );
    Effect.modifyBP(stack, stack.processing, target, 8000, { event: 'turnEnd', count: 1 });
  },
};
