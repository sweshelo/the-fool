import { Unit } from '@/package/core/class/card';
import { Color } from '@/submodule/suit/constant/color';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-3-036 夏風便り
export const effects: CardEffects = {
  // ■夏風便り
  // 対戦相手のユニットがフィールドに出た時、またはあなたの赤属性ユニットがフィールドに出た時、このカードのレベルによって以下の効果が発動する。
  // 【レベル1】対戦相手のトリガーゾーンにあるカードを1枚ランダムで破壊する。
  // 【レベル2～3】対戦相手のトリガーゾーンにあるカードを2枚までランダムで破壊する。
  checkDrive: stack => {
    const owner = stack.processing.owner;
    return (
      owner.opponent.trigger.length > 0 &&
      (stack.source === owner.opponent ||
        (stack.target instanceof Unit && stack.target.catalog.color === Color.RED))
    );
  },
  onDrive: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    const count = self.lv === 1 ? 1 : 2;

    await System.show(stack, '夏風便り', `相手のトリガーゾーンを${count}枚まで破壊`);
    for (const card of EffectHelper.random(owner.opponent.trigger, count))
      Effect.break(stack, self, card);
  },
};
