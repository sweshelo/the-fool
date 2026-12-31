import { type Card, type Unit } from '@/package/core/class/card';
import { Color } from '@/submodule/suit/constant/color';
import { Effect, EffectHelper } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

const canSummon = (card: Card): card is Unit =>
  EffectHelper.isUnit(card, true) && card.catalog.cost === 3;

// 1-4-009 裁断のライブラ
export const effects: CardEffects = {
  // ■エレメント・ライブラ
  // このユニットがフィールドに出た時、あなたのフィールドに［赤／青］属性のユニットがいる場合、それぞれ以下の効果が発動する。
  // ●［赤］
  // 対戦相手のユニットからランダムで2体に3000ダメージを与える。
  // ●［青］
  // あなたの捨札にある進化ユニットカード以外のコスト3のユニットをランダムで1体【特殊召喚】する。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    await EffectHelper.combine(stack, [
      {
        title: 'エレメント・ライブラ',
        description: '相手ユニット2体に3000ダメージ',
        condition:
          owner.field.some(unit => unit.catalog.color === Color.RED) &&
          owner.opponent.field.some(unit => !unit.leaving),
        effect: () => {
          for (const target of EffectHelper.random(
            owner.opponent.field.filter(unit => !unit.leaving),
            2
          ))
            Effect.damage(stack, self, target, 3000);
        },
      },
      {
        title: 'エレメント・ライブラ',
        description: '捨札からコスト3のユニットを特殊召喚',
        condition:
          owner.field.some(unit => unit.catalog.color === Color.BLUE) &&
          owner.field.length < stack.core.room.rule.player.max.field &&
          owner.trash.some(canSummon),
        effect: async () => {
          const [target] = EffectHelper.random(owner.trash.filter(canSummon));
          if (target) await Effect.summon(stack, self, target);
        },
      },
    ]);
  },
};
