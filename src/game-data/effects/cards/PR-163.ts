import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

export const effects: CardEffects = {
  async onAttack(stack: StackWithCard<Unit>) {
    const self = stack.processing;
    const owner = self.owner;
    if (!(stack.target instanceof Unit) || stack.target.owner !== owner.opponent) return;
    await System.show(stack, '黒闇の崩剣', 'レベル+1');
    Effect.clock(stack, self, self, 1);
  },
  async onClockupSelf(stack: StackWithCard<Unit>) {
    const self = stack.processing;
    const owner = self.owner;
    if (!EffectHelper.isUnitSelectable(stack.core, 'opponents', owner)) return;
    await System.show(stack, '黒闇の崩剣', '行動権を消費');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      'opponents',
      '行動権を消費するユニットを選択してください'
    );
    Effect.activate(stack, self, target, false);
  },
  async onOverclockSelf(stack: StackWithCard<Unit>) {
    const self = stack.processing;
    const owner = self.owner;
    if (!EffectHelper.isUnitSelectable(stack.core, 'opponents', owner)) return;
    await System.show(stack, '黒闇の崩剣', '手札に戻す');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      'opponents',
      '手札に戻すユニットを選択してください'
    );
    Effect.bounce(stack, self, target);
  },
};
