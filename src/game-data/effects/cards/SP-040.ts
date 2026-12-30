import { Unit } from '@/package/core/class/card';
import { Color } from '@/submodule/suit/constant/color';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// SP-040 シルキー
export const effects: CardEffects = {
  // 【攻撃禁止】
  // 【無我の境地】
  // ■いっち団結
  // あなたの紫ユニットがアタックするたび、あなたの紫ゲージを+1する。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;

    await System.show(
      stack,
      '攻撃禁止＆無我の境地',
      'アタックできない\n対戦相手の効果によって行動権を消費しない'
    );
    Effect.keyword(stack, self, self, '攻撃禁止');
    Effect.keyword(stack, self, self, '無我の境地');
  },

  onAttack: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (
      stack.source !== owner ||
      !(stack.target instanceof Unit) ||
      stack.target.catalog.color !== Color.PURPLE
    )
      return;
    await System.show(stack, 'いっち団結', '紫ゲージ+1');
    await Effect.modifyPurple(stack, self, owner, 1);
  },
};
