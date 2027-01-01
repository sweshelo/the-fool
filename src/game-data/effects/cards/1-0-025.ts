import { type Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-025 九尾の妖狐
export const effects: CardEffects = {
  // ■九尾の誘惑
  // このユニットがアタックした時、対戦相手のユニットを1体選ぶ。それの行動権を消費する。
  onAttackSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (!EffectHelper.isUnitSelectable(stack.core, 'opponents', owner)) return;

    await System.show(stack, '九尾の誘惑', '行動権を消費');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      'opponents',
      '行動権を消費するユニットを選択してください'
    );
    Effect.activate(stack, self, target, false);
  },
};
