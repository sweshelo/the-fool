import { type Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-106 シルフの戦士
export const effects: CardEffects = {
  // ■リターン
  // このユニットがプレイヤーアタックに成功した時、対戦相手のレベル2以上のユニットを1体選ぶ。それを対戦相手の手札に戻す。（手札が上限を超える場合、捨札に送られる）
  onPlayerAttackSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const filter = (unit: Unit) => unit.owner === owner.opponent && !unit.leaving && unit.lv >= 2;
    if (!EffectHelper.isUnitSelectable(stack.core, filter, owner)) return;

    await System.show(stack, 'リターン', 'レベル2以上を手札に戻す');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      filter,
      '手札に戻すユニットを選択してください'
    );
    Effect.bounce(stack, self, target, 'hand');
  },
};
