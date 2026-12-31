import { type Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-036 フレスベルグ
export const effects: CardEffects = {
  // ■デリート
  // このユニットがプレイヤーアタックに成功した時、対戦相手のレベル2以上のユニットを1体選ぶ。それを破壊する。
  onPlayerAttackSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const filter = (unit: Unit) => unit.owner === owner.opponent && !unit.leaving && unit.lv >= 2;
    if (!EffectHelper.isUnitSelectable(stack.core, filter, owner)) return;

    await System.show(stack, 'デリート', 'レベル2以上を破壊');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      filter,
      '破壊するユニットを選択してください'
    );
    Effect.break(stack, self, target);
  },
};
