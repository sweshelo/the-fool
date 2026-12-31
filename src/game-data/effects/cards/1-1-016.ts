import { Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-1-016 ケルピー
export const effects: CardEffects = {
  // ■二十四の白昼夢
  // このユニットがプレイヤーアタックに成功した時、フィールドにいる全てのユニットをお互いのプレイヤーのデッキから消滅させる。
  onPlayerAttackSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    await System.show(
      stack,
      '二十四の白昼夢',
      'お互いのデッキから場のユニットと同名のカードを消滅'
    );
    const players = stack.core.players;
    const names = new Set(players.flatMap(player => player.field.map(unit => unit.catalog.name)));
    const targets = players.flatMap(player =>
      player.deck.filter(card => card instanceof Unit && names.has(card.catalog.name))
    );
    for (const card of targets) Effect.delete(stack, self, card);
  },
};
