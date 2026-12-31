import { Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-1-016 ケルピー
export const effects: CardEffects = {
  // ■二十四の白昼夢
  // このユニットがプレイヤーアタックに成功した時、フィールドにいる全てのユニットをお互いのプレイヤーのデッキから消滅させる。
  onPlayerAttackSelf: async (stack: StackWithCard<Unit>) => {
    await System.show(
      stack,
      '二十四の白昼夢',
      'お互いのデッキからフィールドのユニットと同名のカードを消滅'
    );
    const players = stack.core.players;
    const names = new Set(players.flatMap(player => player.field.map(unit => unit.catalog.name)));
    players
      .flatMap(player => player.deck)
      .filter(card => card instanceof Unit && names.has(card.catalog.name))
      .forEach(card => Effect.delete(stack, stack.processing, card));
  },
};
