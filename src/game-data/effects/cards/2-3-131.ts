import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-3-131 麗忍のエリカ
export const effects: CardEffects = {
  // ■暗歩・朧隠れ
  // このユニットはコスト［6-あなたの紫ゲージの数］以上のユニットにブロックされない。
  // ■先陣の女傑
  // このユニットがフィールドに出た時、あなたのフィールドに【忍者】ユニットが3体以上いる場合、このユニットに【スピードムーブ】を与える。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;

    await EffectHelper.combine(stack, [
      {
        title: '暗歩・朧隠れ',
        description: 'コスト[6-紫ゲージ]以上にブロックされない',
        effect: () =>
          Effect.keyword(stack, self, self, '次元干渉', {
            condition: (_, blocker) => (blocker?.catalog.cost ?? 0) >= 6 - (owner.purple ?? 0),
          }),
      },
      {
        title: '先陣の女傑',
        description: '行動制限の影響を受けない',
        condition: owner.field.filter(unit => unit.catalog.species?.includes('忍者')).length >= 3,
        effect: () => Effect.speedMove(stack, self),
      },
    ]);
  },
};
