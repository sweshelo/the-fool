import type { Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import { PermanentEffect } from '../engine/permanent';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-207 ネメシス
export const effects: CardEffects = {
  // 【スピードムーブ】
  // ■闘士／悪魔
  // このユニットのBPは、あなたのフィールドの【悪魔】ユニット1体につき+1000される。
  // ■神罰の執行人
  // このユニットがアタックした時、対戦相手のジョーカーゲージを5%減少させる。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;

    await System.show(
      stack,
      'スピードムーブ＆闘士／悪魔',
      '行動制限の影響を受けない\nBP+[味方の【悪魔】×1000]'
    );
    Effect.speedMove(stack, self);
  },

  fieldEffect: stack => {
    const self = stack.processing;
    PermanentEffect.mount(self, {
      targets: ['self'],
      effectCode: '闘士／悪魔',
      effect: (_, source) =>
        Effect.dynamicBP(
          stack,
          self,
          self,
          target =>
            target.owner.field.filter(unit => unit.catalog.species?.includes('悪魔')).length * 1000,
          { source }
        ),
    });
  },

  onAttackSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;

    await System.show(stack, '神罰の執行人', '相手のジョーカーゲージ-5%');
    Effect.modifyJokerGauge(stack, self, owner.opponent, -5);
  },
};
