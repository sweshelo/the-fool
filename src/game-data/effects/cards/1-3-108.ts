import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-108 オトタチバナヒメ
export const effects: CardEffects = {
  // ■カウンター・クロック
  // あなたがプレイヤーアタックを受けるたび、ユニットを1体選ぶ。それのレベルを+1する。
  // ■浮き輪をあげるっ！
  // このユニットが対戦相手のターンに破壊された時、あなたのユニットを1体選ぶ。それの行動権を回復する。
  onPlayerAttack: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (stack.target !== owner) return;
    const filter = (unit: Unit) => !unit.leaving && unit.lv < 3;
    if (!EffectHelper.isUnitSelectable(stack.core, filter, owner)) return;
    await System.show(stack, 'カウンター・クロック', 'レベル+1');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      filter,
      'レベルを上げるユニットを選択してください'
    );
    Effect.clock(stack, self, target, 1);
  },

  onBreakSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (stack.core.getTurnPlayer() !== owner.opponent) return;
    const filter = (unit: Unit) => !unit.leaving && unit.owner === owner;
    if (!EffectHelper.isUnitSelectable(stack.core, filter, owner)) return;
    await System.show(stack, '浮き輪をあげるっ！', '味方1体の行動権を回復');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      filter,
      '行動権を回復するユニットを選択してください'
    );
    Effect.activate(stack, self, target, true);
  },
};
