import { type Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-1-076 月夜のオデット
export const effects: CardEffects = {
  // ■リターン
  // このユニットがフィールドに出た時、対戦相手の行動済ユニット1体を選ぶ。それを手札に戻す。（手札が上限を超える場合、捨札に送られる）
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const filter = (unit: Unit) => unit.owner === owner.opponent && !unit.leaving && !unit.active;
    if (!EffectHelper.isUnitSelectable(stack.core, filter, owner)) return;

    await System.show(stack, 'リターン', '行動済ユニットを手札に戻す');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      filter,
      '手札に戻すユニットを選択してください'
    );
    Effect.bounce(stack, self, target, 'hand');
  },
};
