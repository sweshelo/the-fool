import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-015 TA-YU
export const effects: CardEffects = {
  // ■一夜切り
  // このユニットがフィールドに出た時、あなたのデッキからカードを3枚までランダムで捨てる。
  // ■お戯れを
  // このユニットが破壊された時、ユニットを1体選ぶ。それのレベルを+1する。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (!owner.deck.length) return;
    await System.show(stack, '一夜切り', 'デッキからランダムで3枚まで捨てる');
    for (const card of EffectHelper.random(owner.deck, 3)) Effect.break(stack, self, card);
  },

  onBreakSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;

    const filter = (unit: Unit) => !unit.leaving && unit.lv < 3;
    if (!EffectHelper.isUnitSelectable(stack.core, filter, owner)) return;
    await System.show(stack, 'お戯れを', 'レベル+1');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      filter,
      'レベルを上げるユニットを選択してください'
    );
    Effect.clock(stack, self, target, 1);
  },
};
