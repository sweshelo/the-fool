import type { Player } from '@/package/core/class/Player';
import { Card, Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

const opponentOnField = (owner: Player) => (unit: Unit) =>
  unit.owner === owner.opponent && !unit.leaving;

// 2-2-135 ラピッド・ファイア
export const effects: CardEffects = {
  // ■ラピッド・ファイア
  // あなたが効果によって対戦相手のユニットにダメージを与えた時、対戦相手のユニットを2体まで選ぶ。それに3000ダメージ与える。
  checkDamage: stack => {
    const owner = stack.processing.owner;
    return (
      stack.option?.type === 'damage' &&
      stack.option.cause === 'effect' &&
      stack.option.value > 0 &&
      stack.source instanceof Card &&
      stack.source.owner === owner &&
      stack.target instanceof Unit &&
      stack.target.owner === owner.opponent &&
      EffectHelper.isUnitSelectable(stack.core, opponentOnField(owner), owner)
    );
  },
  onDamage: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, 'ラピッド・ファイア', '2体まで3000ダメージ');
    const targets = await EffectHelper.pickUnit(
      stack,
      owner,
      opponentOnField(owner),
      'ダメージを与えるユニットを選択してください',
      2
    );
    for (const target of targets) Effect.damage(stack, self, target, 3000);
  },
};
