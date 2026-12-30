import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-1-123 秘剣の般若
export const effects: CardEffects = {
  // ■切り捨て御免
  // <span class="font_p">［▲1］</span>このユニットがフィールドに出た時、あなたの紫ゲージが1以上の場合、対戦相手のユニットを1体選ぶ。それに［あなたの紫ゲージ×1000］ダメージを与える。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const purple = owner.purple ?? 0;
    if (!purple) return;
    const filter = (unit: Unit) => !unit.leaving && unit.owner === owner.opponent;
    if (!EffectHelper.isUnitSelectable(stack.core, filter, owner)) return;
    await System.show(stack, '切り捨て御免', '敵1体に[紫ゲージ×1000]ダメージ');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      filter,
      'ダメージを与えるユニットを選択してください'
    );
    Effect.damage(stack, self, target, purple * 1000);
  },
};
