import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-031 エンプーサ
export const effects: CardEffects = {
  // ■月夜の誘惑
  // <span class="font_p">［▲1］</span>このユニットがアタックした時、あなたの紫ゲージが1以上の場合、対戦相手のレベル2以上のユニットを1体選ぶ。それを破壊する。あなたの紫ゲージを-1する。
  onAttackSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if ((owner.purple ?? 0) < 1) return;
    const filter = (unit: Unit) => !unit.leaving && unit.owner === owner.opponent && unit.lv >= 2;
    if (!EffectHelper.isUnitSelectable(stack.core, filter, owner)) return;
    await System.show(stack, '月夜の誘惑', 'レベル2以上の敵1体を破壊\n紫ゲージ-1');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      filter,
      '破壊するユニットを選択してください'
    );
    Effect.break(stack, self, target);
    await Effect.modifyPurple(stack, self, owner, -1);
  },
};
