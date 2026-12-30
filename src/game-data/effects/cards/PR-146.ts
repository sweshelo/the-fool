import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-146 小さき命
export const effects: CardEffects = {
  // ■小さき命
  // あなたのユニットがフィールドに出た時、対戦相手のユニットを1体選ぶ。それの基本BPを-1000し、【攻撃禁止】を与える。
  checkDrive: stack =>
    stack.source === stack.processing.owner &&
    EffectHelper.isUnitSelectable(stack.core, 'opponents', stack.processing.owner),
  onDrive: async (stack: StackWithCard) => {
    await System.show(stack, '小さき命', '基本BP-1000\n【攻撃禁止】を与える');
    const [target] = await EffectHelper.pickUnit(
      stack,
      stack.processing.owner,
      'opponents',
      '基本BPを-1000するユニットを選択してください'
    );
    Effect.modifyBP(stack, stack.processing, target, -1000, { isBaseBP: true });
    Effect.keyword(stack, stack.processing, target, '攻撃禁止');
  },
};
