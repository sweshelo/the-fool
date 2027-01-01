import { Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

function beasts(stack: StackWithCard) {
  return stack.core.players.flatMap(player =>
    player.field.filter(unit => !unit.leaving && unit.catalog.species?.includes('珍獣'))
  );
}

// 1-2-065 ファンシー・ワールド
export const effects: CardEffects = {
  // ■ファンシー・ワールド
  // 対戦相手のターン開始時、フィールドにいる全てのユニットをお互いのプレイヤーのデッキから消滅させる。
  checkTurnStart: stack =>
    stack.source.id === stack.processing.owner.opponent.id &&
    stack.core.players.some(player => player.field.length > 0),
  onTurnStart: async (stack: StackWithCard) => {
    await System.show(
      stack,
      'ファンシー・ワールド',
      'お互いのデッキから場のユニットと同名のカードを消滅'
    );
    const players = stack.core.players;
    const names = new Set(players.flatMap(player => player.field.map(unit => unit.catalog.name)));
    const targets = players.flatMap(player =>
      player.deck.filter(card => card instanceof Unit && names.has(card.catalog.name))
    );
    for (const card of targets) Effect.delete(stack, stack.processing, card);
  },

  // あなたのユニットがフィールドに出た時、全ての【珍獣】ユニットを破壊する。
  checkDrive: stack => stack.source.id === stack.processing.owner.id && beasts(stack).length > 0,
  onDrive: async (stack: StackWithCard) => {
    await System.show(stack, 'ファンシー・ワールド', '全ての【珍獣】を破壊');
    for (const unit of beasts(stack)) Effect.break(stack, stack.processing, unit);
  },
};
