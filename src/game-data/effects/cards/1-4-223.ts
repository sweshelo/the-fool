import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-223 アジ・ダハーカ
export const effects: CardEffects = {
  // ■黒滅竜の怨嗟
  // このユニットがオーバークロックした時、対戦相手のレベル2以上のユニットを1体選ぶ。それを破壊する。
  onOverclockSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;

    const filter = (unit: Unit) => !unit.leaving && unit.owner === owner.opponent && unit.lv >= 2;
    if (!EffectHelper.isUnitSelectable(stack.core, filter, owner)) return;
    await System.show(stack, '黒滅竜の怨嗟', 'レベル2以上の敵1体を破壊');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      filter,
      '破壊するユニットを選択してください'
    );
    Effect.break(stack, self, target);
  },
};
