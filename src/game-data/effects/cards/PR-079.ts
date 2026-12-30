import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-079 タイムオブプリンセス
export const effects: CardEffects = {
  // ■タイムオブプリンセス
  // あなたのユニットがフィールドに出た時、対戦相手のコスト2以下のユニットを1体選ぶ。それを対戦相手の手札に戻す。
  // あなたのユニットがアタックした時、対戦相手のコスト4以下のユニットを1体選ぶ。それの行動権を消費する。
  checkDrive: stack => {
    const owner = stack.processing.owner;
    return (
      stack.source === owner &&
      EffectHelper.isUnitSelectable(
        stack.core,
        unit => unit.owner === owner.opponent && !unit.leaving && unit.catalog.cost <= 2,
        owner
      )
    );
  },
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, 'タイムオブプリンセス', 'コスト2以下のユニットを手札に戻す');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit.owner === owner.opponent && !unit.leaving && unit.catalog.cost <= 2,
      '手札に戻すユニットを選択してください'
    );
    Effect.bounce(stack, stack.processing, target, 'hand');
  },

  checkAttack: stack => {
    const owner = stack.processing.owner;
    return (
      stack.source === owner &&
      EffectHelper.isUnitSelectable(
        stack.core,
        unit => unit.owner === owner.opponent && !unit.leaving && unit.catalog.cost <= 4,
        owner
      )
    );
  },
  onAttack: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, 'タイムオブプリンセス', 'コスト4以下のユニットの行動権を消費');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit.owner === owner.opponent && !unit.leaving && unit.catalog.cost <= 4,
      '行動権を消費するユニットを選択してください'
    );
    Effect.activate(stack, stack.processing, target, false);
  },
};
