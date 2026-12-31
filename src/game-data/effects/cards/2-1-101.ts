import { type Unit } from '@/package/core/class/card';
import { Effect, EffectHelper } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-1-101 グリードドラゴン
export const effects: CardEffects = {
  // 【貫通】
  // ■ウォークライ
  // このユニットがフィールドに出た時、このユニットのレベルによって以下の効果が発動する。
  // 【レベル1】
  // 対戦相手のトリガーゾーンにあるカードを1枚ランダムで破壊する。
  // 【レベル2以上】
  // 対戦相手のトリガーゾーンにあるカードを1枚ランダムで破壊する。このユニットに【スピードムーブ】を与える。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    await EffectHelper.combine(stack, [
      {
        title: '貫通',
        description: 'ブロックを貫通してプレイヤーにダメージを与える',
        effect: () => Effect.keyword(stack, self, self, '貫通'),
      },
      {
        title: 'ウォークライ',
        description: 'トリガーゾーンを1枚破壊',
        condition: owner.opponent.trigger.length > 0,
        effect: () => {
          const [card] = EffectHelper.random(owner.opponent.trigger);
          if (card) Effect.break(stack, self, card);
        },
      },
      {
        title: 'ウォークライ',
        description: '【スピードムーブ】を得る',
        condition: self.lv >= 2,
        effect: () => Effect.speedMove(stack, self),
      },
    ]);
  },
};
