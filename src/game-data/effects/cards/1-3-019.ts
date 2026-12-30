import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-019 魔性の妖狐
export const effects: CardEffects = {
  // ■妖艶なささやき
  // 対戦相手の手札が2枚以下の場合、以下の効果が発動する。
  // このユニットがフィールドに出た時、あなたはインターセプトカードを1枚引く。
  // このユニットがプレイヤーアタックに成功した時、対戦相手のレベル2以上のユニットを1体選ぶ。それを破壊する。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (owner.opponent.hand.length > 2) return;
    await System.show(stack, '妖艶なささやき', 'インターセプトカードを1枚引く');
    EffectTemplate.reinforcements(stack, owner, { type: ['intercept'] });
  },

  onPlayerAttackSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (owner.opponent.hand.length > 2) return;
    const filter = (unit: Unit) => !unit.leaving && unit.owner === owner.opponent && unit.lv >= 2;
    if (!EffectHelper.isUnitSelectable(stack.core, filter, owner)) return;
    await System.show(stack, '妖艶なささやき', 'レベル2以上の敵1体を破壊');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      filter,
      '破壊するユニットを選択してください'
    );
    Effect.break(stack, self, target);
  },
};
