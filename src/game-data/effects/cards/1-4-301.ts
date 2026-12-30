import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

async function killingShow(stack: StackWithCard<Unit>) {
  const self = stack.processing;
  const owner = self.owner;
  const damage = owner.opponent.hand.length * 1000;
  if (
    !damage ||
    !EffectHelper.isUnitSelectable(stack.core, 'owns', owner) ||
    !EffectHelper.isUnitSelectable(stack.core, 'opponents', owner)
  )
    return;
  await System.show(stack, 'キリング・ショー', '味方と敵1体ずつに[相手の手札枚数×1000]ダメージ');
  const [own] = await EffectHelper.pickUnit(
    stack,
    owner,
    unit => unit.owner === owner && !unit.leaving,
    'ダメージを与える味方ユニットを選択してください'
  );
  const [opponent] = await EffectHelper.pickUnit(
    stack,
    owner,
    unit => unit.owner === owner.opponent && !unit.leaving,
    'ダメージを与える敵ユニットを選択してください'
  );
  Effect.damage(stack, self, own, damage);
  Effect.damage(stack, self, opponent, damage);
}

// 1-4-301 ファニーテイマー
export const effects: CardEffects = {
  // ■キリング・ショー
  // このユニットがフィールドに出た時、またはこのユニットがオーバークロックした時、あなたのユニットと対戦相手のユニットをそれぞれ1体ずつ選ぶ。それらに［対戦相手の手札の枚数×1000］ダメージを与える。
  onDriveSelf: killingShow,
  onOverclockSelf: killingShow,
};
