import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-047 魔王の鍵
export const effects: CardEffects = {
  // ■魔王の鍵
  // あなたのユニットがフィールドに出た時、あなたのフィールドに【悪魔】ユニットが4体以上いる場合、対戦相手のユニットを1体選ぶ。それに10000ダメージを与える。
  checkDrive: stack =>
    stack.source === stack.processing.owner &&
    stack.processing.owner.field.filter(unit => unit.catalog.species?.includes('悪魔')).length >=
      4 &&
    EffectHelper.isUnitSelectable(stack.core, 'opponents', stack.processing.owner),
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '魔王の鍵', '10000ダメージ');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit.owner === owner.opponent && !unit.leaving,
      '10000ダメージを与えるユニットを選択してください'
    );
    Effect.damage(stack, stack.processing, target, 10000);
  },
};
