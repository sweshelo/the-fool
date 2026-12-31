import { type Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-101 常夜のフレイヤ
export const effects: CardEffects = {
  // ■常夜の始まり
  // このユニットがフィールドに出た時、お互いのプレイヤーはトリガーゾーンにあるカードを1枚ランダムで破壊する。
  // ■夜はこれから
  // このユニットが戦闘した時、戦闘中の相手ユニットより自身のBPが低い場合、戦闘中の相手ユニットに1000ダメージを与える。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    if (!stack.core.players.some(player => player.trigger.length)) return;

    await System.show(stack, '常夜の始まり', 'お互いのトリガーゾーンを1枚ずつ破壊');
    for (const player of stack.core.players) {
      const [card] = EffectHelper.random(player.trigger);
      if (card) Effect.break(stack, self, card);
    }
  },

  onBattleSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const units = EffectHelper.battleUnits(stack);
    if (!units || self.currentBP >= units.opponent.currentBP) return;

    await System.show(stack, '夜はこれから', '戦闘中の相手ユニットに1000ダメージ');
    Effect.damage(stack, self, units.opponent, 1000);
  },
};
