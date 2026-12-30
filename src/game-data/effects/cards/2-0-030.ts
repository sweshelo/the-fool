import type { Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import { PermanentEffect } from '../engine/permanent';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-030 クラブゲイナー
export const effects: CardEffects = {
  // 【消滅効果耐性】
  // ■ダークウォーク
  // <span class="font_p">［▲3］</span>あなたの紫ゲージが3以上の場合、このユニットのBPを+2000し、【不屈】を与える。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;

    await System.show(
      stack,
      '消滅効果耐性＆ダークウォーク',
      '対戦相手の効果によって消滅しない\n紫ゲージが3以上の場合BP+2000\n【不屈】を得る'
    );
    Effect.keyword(stack, self, self, '消滅効果耐性');
  },

  fieldEffect: stack => {
    const self = stack.processing;
    PermanentEffect.mount(self, {
      targets: ['self'],
      effectCode: 'ダークウォーク',
      condition: () => (self.owner.purple ?? 0) >= 3,
      effect: (_, source) => {
        Effect.modifyBP(stack, self, self, 2000, { source });
        Effect.keyword(stack, self, self, '不屈', { source });
      },
    });
  },
};
