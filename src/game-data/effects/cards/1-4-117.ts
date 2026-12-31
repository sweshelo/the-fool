import { Unit } from '@/package/core/class/card';
import { Color } from '@/submodule/suit/constant/color';
import { Effect, EffectHelper } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-117 荒海のカプリコーン
export const effects: CardEffects = {
  // ■エレメント・カプリコーン
  // このユニットがフィールドに出た時、あなたのフィールドに［黄／青］属性のユニットがいる場合、それぞれ以下の効果が発動する。
  // ●［黄］
  // 対戦相手のユニットを1体選ぶ。それの行動権を消費する。
  // ●［青］
  // あなたの捨札にあるユニットカードを1枚ランダムで手札に加える。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const [card] = EffectHelper.random(owner.trash.filter(card => card instanceof Unit));

    await EffectHelper.combine(stack, [
      {
        title: 'エレメント・カプリコーン',
        description: '相手ユニットの行動権を消費',
        condition:
          owner.field.some(unit => unit.catalog.color === Color.YELLOW) &&
          EffectHelper.isUnitSelectable(stack.core, 'opponents', owner),
        effect: async () => {
          const [target] = await EffectHelper.pickUnit(
            stack,
            owner,
            'opponents',
            '行動権を消費するユニットを選択してください'
          );
          Effect.activate(stack, self, target, false);
        },
      },
      {
        title: 'エレメント・カプリコーン',
        description: '捨札からユニットカードを1枚回収',
        condition:
          card !== undefined &&
          owner.hand.length < stack.core.room.rule.player.max.hand &&
          owner.field.some(unit => unit.catalog.color === Color.BLUE),
        effect: () => card && Effect.move(stack, self, card, 'hand'),
      },
    ]);
  },
};
