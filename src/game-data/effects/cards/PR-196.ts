import { Color } from '@/submodule/suit/constant/color';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-196 不屈の闘志
export const effects: CardEffects = {
  // ■不屈の闘志
  // あなたのユニットがフィールドに出た時、あなたのフィールドに赤属性ユニットがいる場合、対戦相手のユニットを1体選ぶ。それに【沈黙】を与え、10000ダメージを与える。
  checkDrive: stack =>
    stack.source === stack.processing.owner &&
    stack.processing.owner.field.some(unit => unit.catalog.color === Color.RED) &&
    EffectHelper.isUnitSelectable(stack.core, 'opponents', stack.processing.owner),
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '不屈の闘志', '【沈黙】を与える\n10000ダメージ');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit.owner === owner.opponent && !unit.leaving,
      '【沈黙】を与えるユニットを選択してください'
    );
    Effect.keyword(stack, stack.processing, target, '沈黙');
    Effect.damage(stack, stack.processing, target, 10000);
  },
};
