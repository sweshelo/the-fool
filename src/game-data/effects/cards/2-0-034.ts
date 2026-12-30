import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-034 スピリット
export const effects: CardEffects = {
  // ■空間迷宮
  // <span class="font_p">［▲1］</span>このユニットがフィールドに出た時、あなたの紫ゲージが1以上の場合、対戦相手のユニットを1体選ぶ。それを対戦相手の手札に戻す。あなたの紫ゲージを-1する。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if ((owner.purple ?? 0) < 1) return;
    const filter = (unit: Unit) => !unit.leaving && unit.owner === owner.opponent;
    if (!EffectHelper.isUnitSelectable(stack.core, filter, owner)) return;
    await System.show(stack, '空間迷宮', '敵1体を手札に戻す\n紫ゲージ-1');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      filter,
      '手札に戻すユニットを選択してください'
    );
    Effect.bounce(stack, self, target, 'hand');
    await Effect.modifyPurple(stack, self, owner, -1);
  },
};
