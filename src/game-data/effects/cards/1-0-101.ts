import { type Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-101 クマゴロウ
export const effects: CardEffects = {
  // ■サポーター
  // あなたのターン開始時、あなたのユニットを1体選ぶ。ターン終了時までそれのBPを+1000する。
  onTurnStart: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (stack.source !== owner) return;
    if (!EffectHelper.isUnitSelectable(stack.core, 'owns', owner)) return;

    await System.show(stack, 'サポーター', 'BP+1000');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      'owns',
      'BPを上げるユニットを選択してください'
    );
    Effect.modifyBP(stack, self, target, 1000, { event: 'turnEnd', count: 1 });
  },
};
