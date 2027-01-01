import type { Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-1-002 ファイアウォーリア
export const effects: CardEffects = {
  // ■ヘルフレイムエナジー
  // このユニットがフィールドに出た時、このユニットのレベルによって以下の効果が発動する。
  // 【レベル1】
  // 対戦相手の全てのユニットに1000ダメージを与える。
  // 【レベル2以上】
  // 対戦相手の全てのユニットに2000ダメージを与える。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const targets = self.owner.opponent.field.filter(unit => !unit.leaving);
    if (targets.length === 0) return;

    const damage = self.lv === 1 ? 1000 : 2000;
    await System.show(stack, 'ヘルフレイムエナジー', `敵全体に${damage}ダメージ`);
    for (const unit of targets) Effect.damage(stack, self, unit, damage);
  },
};
