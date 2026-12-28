import type { CardEffects, StackWithCard } from '../schema/types';
import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';

// AI-042 提灯おばけのヒョイ
// ■裏路地の道案内
// ［▼1］このユニットがフィールドに出た時、あなたの紫ゲージが1以下の場合、あなたの紫ゲージを+1する。
// ■起動・雪灯籠
// ［▲2］あなたの紫ゲージが2以上の場合、フィールドにいるユニットを1体選ぶ。それに【氷結】を与える。あなたの紫ゲージを-2する。
export const effects: CardEffects = {
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if ((owner.purple ?? 0) > 1) return;
    await System.show(stack, '裏路地の道案内', '紫ゲージ+1');
    await Effect.modifyPurple(stack, self, owner, 1);
  },
  isBootable: (core, self) =>
    (self.owner.purple ?? 0) >= 2 && EffectHelper.isUnitSelectable(core, 'all', self.owner),
  onBootSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;

    await EffectHelper.combine(stack, [
      {
        title: '起動・雪灯籠',
        description: '【氷結】を付与',
        effect: async () => {
          const [unit] = await EffectHelper.pickUnit(
            stack,
            owner,
            'all',
            '【氷結】を与えるユニットを選んでください。'
          );
          Effect.keyword(stack, self, unit, '氷結');
        },
      },
      {
        title: '起動・雪灯籠',
        description: '紫ゲージ-2',
        effect: () => Effect.modifyPurple(stack, self, owner, -2),
      },
    ]);
  },
};
