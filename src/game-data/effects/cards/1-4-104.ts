import type { Unit } from '@/package/core/class/card';
import { Color } from '@/submodule/suit/constant/color';
import { Effect, EffectHelper, EffectTemplate } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-104 慧眼サジタリウス
export const effects: CardEffects = {
  // ■エレメント・サジタリウス
  // このユニットがフィールドに出た時、あなたのフィールドに［青／緑］属性のユニットがいる場合、それぞれ以下の効果が発動する。
  // ●［青］
  // あなたはインターセプトカードを1枚引く。
  // ●［緑］
  // 対戦相手のユニットを1体選ぶ。自身とそのユニットはお互いのユニットに等しいBPダメージを与えあう。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const colors = owner.field.map(unit => unit.catalog.color);
    const filter = (unit: Unit) => unit.owner === owner.opponent && !unit.leaving;

    await EffectHelper.combine(stack, [
      {
        title: 'エレメント・サジタリウス',
        description: 'インターセプトカードを1枚引く',
        condition:
          colors.includes(Color.BLUE) && owner.hand.length < stack.core.room.rule.player.max.hand,
        effect: () => EffectTemplate.reinforcements(stack, owner, { type: ['intercept'] }),
      },
      {
        title: 'エレメント・サジタリウス',
        description: 'お互いにBPダメージ',
        condition:
          colors.includes(Color.GREEN) && EffectHelper.isUnitSelectable(stack.core, filter, owner),
        effect: async () => {
          const [target] = await EffectHelper.pickUnit(
            stack,
            owner,
            filter,
            'ダメージを与えあうユニットを選択してください'
          );
          const counterDamage = target.currentBP;
          Effect.damage(stack, self, target, self.currentBP);
          Effect.damage(stack, self, self, counterDamage);
        },
      },
    ]);
  },
};
