import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';
import type { Unit } from '@/package/core/class/card';
import type { Player } from '@/package/core/class/Player';

const minLevel = (owner: Player) => ((owner.purple ?? 0) >= 3 ? 2 : 3);
const canDestroy = (owner: Player) => (unit: Unit) =>
  unit.owner === owner.opponent && !unit.leaving && unit.lv >= minLevel(owner);

// 2-0-146 魔道の誘い
export const effects: CardEffects = {
  // ■魔道の誘い
  // <span class="font_p">［▼2］</span>あなたのユニットがフィールドに出た時、あなたの紫ゲージが2以下の場合、対戦相手のレベル3以上のユニットを1体選ぶ。それを破壊する。
  // <span class="font_p">［▲3］</span>あなたのユニットがフィールドに出た時、あなたの紫ゲージが3以上の場合、対戦相手のレベル2以上のユニットを1体選ぶ。それを破壊する。
  checkDrive: stack => {
    const owner = stack.processing.owner;
    return (
      stack.source === owner && EffectHelper.isUnitSelectable(stack.core, canDestroy(owner), owner)
    );
  },
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '魔道の誘い', `レベル${minLevel(owner)}以上の敵1体を破壊`);
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      canDestroy(owner),
      '破壊するユニットを選択してください'
    );
    Effect.break(stack, stack.processing, target);
  },
};
