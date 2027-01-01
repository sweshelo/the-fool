import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper } from '..';
import { PermanentEffect } from '../engine/permanent';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-127 幽境のレイシー
export const effects: CardEffects = {
  // ■黄泉がえり
  // <span class="font_p">［▼2］</span>このユニットがフィールドに出た時、あなたの紫ゲージが2以下の場合、このユニットに【不屈】を与える。
  // ■さとり
  // <span class="font_p">［▲3］</span>あなたの紫ゲージが3以上の時、このユニットに【無我の境地】を与える。
  // ■奇々怪々
  // このユニットのBPは+［あなたの受けているライフダメージ×1000］される。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const purple = self.owner.purple ?? 0;
    await EffectHelper.combine(stack, [
      {
        title: '黄泉がえり',
        description: '【不屈】を得る',
        condition: purple <= 2,
        effect: () => Effect.keyword(stack, self, self, '不屈'),
      },
      {
        title: 'さとり',
        description: '【無我の境地】を得る',
        condition: purple >= 3,
        effect: () => {}, // キーワードは fieldEffect で付与
      },
      {
        title: '奇々怪々',
        description: 'BP+[ライフダメージ×1000]',
        effect: () => {}, // BP補正は fieldEffect で適用
      },
    ]);
  },

  fieldEffect: stack => {
    const self = stack.processing;
    PermanentEffect.mount(self, {
      targets: ['self'],
      effectCode: 'さとり',
      condition: () => (self.owner.purple ?? 0) >= 3,
      effect: (_, source) => Effect.keyword(stack, self, self, '無我の境地', { source }),
    });
    PermanentEffect.mount(self, {
      targets: ['self'],
      effectCode: '奇々怪々',
      effect: (_, source) =>
        Effect.dynamicBP(
          stack,
          self,
          self,
          target => (target.owner.life.max - target.owner.life.current) * 1000,
          { source }
        ),
    });
  },
};
