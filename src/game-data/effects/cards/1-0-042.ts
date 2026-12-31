import { type Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-042 ケロール・キッド
export const effects: CardEffects = {
  // ■ウィークネス
  // このユニットがオーバークロックした時、対戦相手のユニットを1体選ぶ。それの基本BPを-3000する。
  onOverclockSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (!EffectHelper.isUnitSelectable(stack.core, 'opponents', owner)) return;

    await System.show(stack, 'ウィークネス', '基本BP-3000');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      'opponents',
      '基本BPを下げるユニットを選択してください'
    );
    Effect.modifyBP(stack, self, target, -3000, { isBaseBP: true });
  },
};
