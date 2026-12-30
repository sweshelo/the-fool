import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-138 威令フルーレティ
export const effects: CardEffects = {
  // ■プログラムアーミー
  // このユニット以外のあなたのユニットがフィールドに出るたび、それの基本BPを+2000する。
  // ■チャージ
  // 対戦相手のターン開始時、対戦相手のCPを+1する。
  onDrive: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (
      !(stack.target instanceof Unit) ||
      stack.target === self ||
      stack.target.owner !== owner ||
      EffectHelper.presence(stack, stack.target) !== 'present'
    )
      return;
    await System.show(stack, 'プログラムアーミー', '基本BP+2000');
    Effect.modifyBP(stack, self, stack.target, 2000, { isBaseBP: true });
  },

  onTurnStart: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (stack.source !== owner.opponent) return;
    await System.show(stack, 'チャージ', '相手のCP+1');
    Effect.modifyCP(stack, self, owner.opponent, 1);
  },
};
