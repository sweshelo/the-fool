import { Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

const getNinja = (stack: StackWithCard): Unit | undefined =>
  [stack.source, stack.target].find(
    (object): object is Unit =>
      object instanceof Unit &&
      object.owner.id === stack.processing.owner.id &&
      (object.catalog.species?.includes('忍者') ?? false) &&
      stack.processing.owner.field.some(unit => unit.id === object.id)
  );

export const effects: CardEffects = {
  // ■忍法「変わり身」
  // あなたの【忍者】ユニットが戦闘した時、あなたのフィールドにユニットが4体以下の場合、それをあなたのフィールドに【複製】し、破壊する。戦闘中の相手ユニットに【呪縛】を与える。
  checkBattle: (stack: StackWithCard): boolean =>
    getNinja(stack) !== undefined && stack.processing.owner.field.length <= 4,

  onBattle: async (stack: StackWithCard): Promise<void> => {
    const self = stack.processing;
    const ninja = getNinja(stack);
    if (!ninja) return;
    const enemy = [stack.source, stack.target].find(
      (object): object is Unit => object instanceof Unit && object.id !== ninja.id
    );

    await System.show(stack, '忍法「変わり身」', '【複製】し破壊\n【呪縛】を与える');
    await Effect.clone(stack, self, ninja, self.owner);
    Effect.break(stack, self, ninja);
    if (enemy) Effect.keyword(stack, self, enemy, '呪縛');
  },
};
