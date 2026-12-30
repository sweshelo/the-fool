import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-140 ギルティブレイド
export const effects: CardEffects = {
  // ■ギルティブレイド
  // あなたのユニットがフィールドに出た時、対戦相手のユニットを1体選ぶ。それに2000ダメージを与える。
  // あなたのユニットが戦闘した時、それがアタック中だった場合、あなたのユニットと対戦相手のユニットをそれぞれ1体ずつ選ぶ。それらに5000ダメージを与える。
  checkBattle: stack => {
    const battle = EffectHelper.battleUnits(stack);
    return (
      battle &&
      battle.own === stack.source &&
      EffectHelper.isUnitSelectable(stack.core, 'owns', stack.processing.owner) &&
      EffectHelper.isUnitSelectable(stack.core, 'opponents', stack.processing.owner)
    );
  },
  onBattle: async (stack: StackWithCard) => {
    await System.show(stack, 'ギルティブレイド', '味方と敵1体ずつに5000ダメージ');
    const owner = stack.processing.owner;
    const [own] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit.owner === owner && !unit.leaving,
      '5000ダメージを与える味方ユニットを選択してください'
    );
    const [opponent] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit.owner === owner.opponent && !unit.leaving,
      '5000ダメージを与える敵ユニットを選択してください'
    );
    Effect.damage(stack, stack.processing, own, 5000);
    Effect.damage(stack, stack.processing, opponent, 5000);
  },
  checkDrive: stack => {
    const owner = stack.processing.owner;
    return (
      stack.target instanceof Unit &&
      stack.target.owner === owner &&
      EffectHelper.isUnitSelectable(stack.core, 'opponents', owner)
    );
  },
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, 'ギルティブレイド', '2000ダメージ');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit.owner === owner.opponent && !unit.leaving,
      '2000ダメージを与えるユニットを選択してください'
    );
    Effect.damage(stack, stack.processing, target, 2000);
  },
};
