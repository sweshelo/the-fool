import { Unit } from '@/package/core/class/card';
import { Effect, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

function matchingSpecies({ target, processing }: StackWithCard) {
  if (!(target instanceof Unit)) return [];
  const field = processing.owner.opponent.field;
  return (
    target.catalog.species?.filter(
      kind => field.filter(unit => unit.catalog.species?.includes(kind)).length >= 4
    ) ?? []
  );
}

// 1-3-045 不毛の大地
export const effects: CardEffects = {
  // ■不毛の大地
  // 対戦相手のユニットがフィールドに出た時、フィールドに出たユニットと同じ種族のユニットが対戦相手のフィールドに4体以上いる場合、その種族の全てのユニットに【沈黙】を与える。
  // あなたのターン開始時、あなたはカードを1枚引く。
  checkDrive: stack =>
    stack.source === stack.processing.owner.opponent && matchingSpecies(stack).length > 0,
  onDrive: async (stack: StackWithCard) => {
    await System.show(stack, '不毛の大地', '同じ種族の全ユニットに【沈黙】を与える');
    const species = matchingSpecies(stack);
    for (const unit of stack.core.players.flatMap(player => player.field)) {
      if (species.some(kind => unit.catalog.species?.includes(kind)))
        Effect.keyword(stack, stack.processing, unit, '沈黙');
    }
  },

  checkTurnStart: stack =>
    stack.source === stack.processing.owner &&
    stack.processing.owner.hand.length < stack.core.room.rule.player.max.hand,
  onTurnStart: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '不毛の大地', 'カードを1枚引く');
    EffectTemplate.draw(owner, stack.core);
  },
};
