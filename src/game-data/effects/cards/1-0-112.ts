import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

export const effects: CardEffects = {
  async onDriveSelf(stack: StackWithCard<Unit>) {
    const self = stack.processing;
    const owner = self.owner;
    const cards = EffectHelper.random(
      owner.trash.filter(card => card instanceof Unit),
      3
    );
    if (!cards.length) return;
    await System.show(stack, '死者達のワルツ', '捨札のユニットを3枚まで回収');
    for (const card of cards) Effect.move(stack, self, card, 'hand');
  },
  async onBreakSelf(stack: StackWithCard<Unit>) {
    const self = stack.processing;
    if (self.leaving?.destination !== 'trash') return;
    await System.show(stack, '不死の女王', '自身を手札に戻す');
    Effect.bounce(stack, self, self);
  },
};
