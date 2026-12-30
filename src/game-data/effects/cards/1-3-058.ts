import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-058 聖騎士の雷槍
export const effects: CardEffects = {
  // ■聖騎士の雷槍
  // あなたのユニットがアタックした時、対戦相手のフィールドに行動権を消費しているユニットが2体以上いる場合、対戦相手の行動権消費済みユニットを1体選ぶ。それに5000ダメージを与える。
  checkAttack: stack => {
    const owner = stack.processing.owner;
    return (
      stack.source === owner &&
      owner.opponent.field.filter(unit => !unit.active && !unit.leaving).length >= 2 &&
      EffectHelper.isUnitSelectable(
        stack.core,
        unit => unit.owner === owner.opponent && !unit.active && !unit.leaving,
        owner
      )
    );
  },
  onAttack: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '聖騎士の雷槍', '行動済みの敵に5000ダメージ');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit.owner === owner.opponent && !unit.active && !unit.leaving,
      '5000ダメージを与えるユニットを選択してください'
    );
    Effect.damage(stack, stack.processing, target, 5000);
  },
};
