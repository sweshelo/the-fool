import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import { PermanentEffect } from '../engine/permanent';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-1-005 総督者ネビロス
export const effects: CardEffects = {
  // 【スピードムーブ】
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    await System.show(
      stack,
      'スピードムーブ＆闘士／悪魔',
      '行動制限の影響を受けない\nBP+[自身以外の味方の【悪魔】×2000]'
    );
    Effect.speedMove(stack, stack.processing);
  },

  // ■闘士／悪魔
  // このユニットのBPはあなたのフィールドのこのユニット以外の【悪魔】ユニット1体につき+2000される。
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
            target.owner.field.filter(
              other => other !== target && other.catalog.species?.includes('悪魔')
            ).length * 2000,
          { source }
        ),
    });
  },

  // ■トリガーロスト
  // このユニットがアタックした時、対戦相手のトリガーゾーンにあるカードを1枚ランダムで破壊する。
  onAttackSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const [card] = EffectHelper.random(self.owner.opponent.trigger);
    if (!card) return;
    await System.show(stack, 'トリガーロスト', 'トリガーゾーンのカードを破壊');
    Effect.break(stack, self, card);
  },
};
