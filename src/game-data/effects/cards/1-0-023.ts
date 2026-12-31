import { type Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-023 ラグエル
export const effects: CardEffects = {
  // ■ハードマシンガン
  // このユニットがフィールドに出た時、対戦相手の全ての行動済ユニットに3000ダメージを与える。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const targets = self.owner.opponent.field.filter(unit => !unit.active);
    if (!targets.length) return;

    await System.show(stack, 'ハードマシンガン', '行動済の敵全体に3000ダメージ');
    targets.forEach(unit => Effect.damage(stack, self, unit, 3000));
  },
};
