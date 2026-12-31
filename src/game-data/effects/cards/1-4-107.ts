import { type Unit } from '@/package/core/class/card';
import { Color } from '@/submodule/suit/constant/color';
import { Effect, EffectHelper } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-107 清泉アクエリアス
export const effects: CardEffects = {
  // ■エレメント・アクエリアス
  // このユニットがフィールドに出た時、あなたのフィールドに［赤／緑］属性のユニットがいる場合、それぞれ以下の効果が発動する。
  // ●［赤］
  // 対戦相手のトリガーゾーンにあるカードを1枚ランダムで破壊する。
  // ●［緑］
  // 対戦相手の全てのユニットの基本BPを-1000する。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    await EffectHelper.combine(stack, [
      {
        title: 'エレメント・アクエリアス',
        description: '相手のトリガーゾーンを1枚破壊',
        condition:
          owner.opponent.trigger.length > 0 &&
          owner.field.some(unit => unit.catalog.color === Color.RED),
        effect: () => {
          const [card] = EffectHelper.random(owner.opponent.trigger);
          if (card) Effect.break(stack, self, card);
        },
      },
      {
        title: 'エレメント・アクエリアス',
        description: '相手全体の基本BP-1000',
        condition:
          owner.opponent.field.length > 0 &&
          owner.field.some(unit => unit.catalog.color === Color.GREEN),
        effect: () =>
          owner.opponent.field.forEach(target =>
            Effect.modifyBP(stack, self, target, -1000, { isBaseBP: true })
          ),
      },
    ]);
  },
};
