import { Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

const getVanillaUnit = (stack: StackWithCard): Unit | undefined =>
  [stack.source, stack.target].find(
    (object): object is Unit =>
      object instanceof Unit &&
      object.owner.id === stack.processing.owner.id &&
      !object.catalog.ability
  );

export const effects: CardEffects = {
  // ■古の最終兵器
  // あなたのユニットが戦闘した時、それが効果を持たないユニットだった場合、それ以外の全てのユニットを破壊する。
  checkBattle: (stack: StackWithCard): boolean => {
    const vanilla = getVanillaUnit(stack);
    return (
      vanilla !== undefined &&
      stack.core.players.some(player => player.field.some(unit => unit.id !== vanilla.id))
    );
  },

  onBattle: async (stack: StackWithCard): Promise<void> => {
    const vanilla = getVanillaUnit(stack);
    if (!vanilla) return;
    await System.show(stack, '古の最終兵器', 'それ以外の全てのユニットを破壊');
    stack.core.players
      .flatMap(player => player.field.filter(unit => unit.id !== vanilla.id))
      .forEach(unit => Effect.break(stack, stack.processing, unit));
  },
};
