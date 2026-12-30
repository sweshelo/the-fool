import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-013 ガネーシャ
export const effects: CardEffects = {
  // ■折られし牙
  // あなたのターン終了時、ラウンド数が偶数の場合、対戦相手のコスト3以下のユニットを1体選ぶ。それを対戦相手の手札に戻す。（手札が上限を超える場合、捨札に送られる。）
  onTurnEnd: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (stack.source !== owner || stack.core.round % 2 !== 0) return;
    const filter = (unit: Unit) =>
      !unit.leaving && unit.owner === owner.opponent && unit.catalog.cost <= 3;
    if (!EffectHelper.isUnitSelectable(stack.core, filter, owner)) return;
    await System.show(stack, '折られし牙', 'コスト3以下の敵1体を手札に戻す');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      filter,
      '手札に戻すユニットを選択してください'
    );
    Effect.bounce(stack, self, target, 'hand');
  },
};
