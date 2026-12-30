import type { Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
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
    const low = (self.owner.purple ?? 0) <= 2;
    await System.show(
      stack,
      low ? '黄泉がえり＆奇々怪々' : 'さとり＆奇々怪々',
      `【${low ? '不屈' : '無我の境地'}】を得る\nBP+[ライフダメージ×1000]`
    );
    if (low) Effect.keyword(stack, self, self, '不屈');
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
