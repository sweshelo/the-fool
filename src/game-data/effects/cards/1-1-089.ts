import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

async function drawDragons(stack: StackWithCard, count: number) {
  const self = stack.processing;
  await System.show(stack, '竜の胎動', `【ドラゴン】ユニットを${count}枚引く`);
  const dragons = self.owner.deck.filter(
    card => card instanceof Unit && card.catalog.species?.includes('ドラゴン')
  );
  for (const card of EffectHelper.random(dragons, count)) Effect.move(stack, self, card, 'hand');
}

export const effects: CardEffects = {
  checkDrive: stack =>
    stack.target instanceof Unit && stack.target.owner === stack.processing.owner,
  onDrive: (stack: StackWithCard) => drawDragons(stack, 1),
  checkWin: stack =>
    stack.target instanceof Unit &&
    stack.target.owner === stack.processing.owner &&
    stack.target.catalog.species?.includes('ドラゴン'),
  onWin: (stack: StackWithCard) => drawDragons(stack, 2),
};
