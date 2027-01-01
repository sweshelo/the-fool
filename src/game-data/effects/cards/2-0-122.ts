import type { Unit } from '@/package/core/class/card';
import type { CardEffects, StackWithCard } from '../schema/types';
import { EffectHelper } from '@/game-data/effects/engine/helper';
import { System } from '@/game-data/effects/engine/system';
import { Effect } from '@/game-data/effects/engine/effect';

// 2-0-122 ウィキッドヴィーナス
export const effects: CardEffects = {
  // ■グラビティーウェーブ
  // <span class="font_p">［▲1］</span>このユニットがフィールドに出た時、あなたの紫ゲージ以下のコストの対戦相手のユニットを1体選ぶ。それの行動権を消費する。あなたの紫ゲージを-1する。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const purple = stack.processing.owner.purple ?? 0;
    const filter = (unit: Unit) =>
      unit.owner.id !== stack.processing.owner.id && purple >= unit.catalog.cost && unit.active;
    if (purple >= 1 && !EffectHelper.isUnitSelectable(stack.core, filter, stack.processing.owner))
      return;
    await System.show(stack, 'グラビティーウェーブ', '行動権を消費');
    const [target] = await EffectHelper.pickUnit(
      stack,
      stack.processing.owner,
      filter,
      '行動権を消費するユニットを選択してください'
    );
    Effect.activate(stack, stack.processing, target, false);
    await Effect.modifyPurple(stack, stack.processing, stack.processing.owner, -1);
  },
};
