import { type Unit } from '@/package/core/class/card';
import { PermanentEffect } from '../engine/permanent';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-1-082 ドラグーン・レイア
export const effects: CardEffects = {
  // 【スピードムーブ】
  // ■システムΣ
  // 対戦相手の手札が2枚以下の時、このユニットのBPを+5000する。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    await System.show(
      stack,
      'スピードムーブ＆システムΣ',
      '行動制限の影響を受けない\n相手の手札が2枚以下ならBP+5000'
    );
    Effect.speedMove(stack, self);
  },

  fieldEffect: stack => {
    const self = stack.processing;
    PermanentEffect.mount(self, {
      targets: ['self'],
      effectCode: 'システムΣ',
      condition: () => self.owner.opponent.hand.length <= 2,
      effect: (_, source) => Effect.modifyBP(stack, self, self, 5000, { source }),
    });
  },
};
