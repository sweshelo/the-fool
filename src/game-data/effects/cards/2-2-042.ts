import { Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-2-042 ラスト・インフェルノ
export const effects: CardEffects = {
  // ■ラスト・インフェルノ
  // あなたのコスト4以上のユニットがアタックした時、全てのユニットに7000ダメージを与える。
  checkAttack: stack =>
    stack.source === stack.processing.owner &&
    stack.target instanceof Unit &&
    stack.target.catalog.cost >= 4,
  onAttack: async (stack: StackWithCard) => {
    await System.show(stack, 'ラスト・インフェルノ', '全ユニットに7000ダメージ');
    for (const unit of stack.core.players.flatMap(player => player.field))
      Effect.damage(stack, stack.processing, unit, 7000);
  },
};
