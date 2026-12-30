import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import { GREEN_COMBO } from '../engine/helper/combo';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-116 ヨアヒム
export const effects: CardEffects = {
  // ■連撃・深緑の戒め
  // このユニットがフィールドに出た時、このターンにあなたがこのユニット以外のコスト1以上の緑属性のカードを使用している場合、対戦相手のユニットを1体選ぶ。それに【攻撃禁止】を与える。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (!EffectHelper.combo(stack.core, self, GREEN_COMBO(1))) return;
    const filter = (unit: Unit) => !unit.leaving && unit.owner === owner.opponent;
    if (!EffectHelper.isUnitSelectable(stack.core, filter, owner)) return;
    await System.show(stack, '連撃・深緑の戒め', '敵1体に【攻撃禁止】を与える');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      filter,
      '【攻撃禁止】を与えるユニットを選択してください'
    );
    Effect.keyword(stack, self, target, '攻撃禁止');
  },
};
