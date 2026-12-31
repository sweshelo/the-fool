import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

const boostedOpponent = (stack: StackWithCard) => (unit: Unit) =>
  !unit.leaving && unit.owner === stack.processing.owner.opponent && unit.currentBP > unit.bp;
const canDestroy = (stack: StackWithCard) =>
  EffectHelper.isUnitSelectable(stack.core, boostedOpponent(stack), stack.processing.owner);
const destroy = async (stack: StackWithCard) => {
  const self = stack.processing;
  const owner = self.owner;
  await System.show(stack, 'ラストディゾナンス', '一時的にBPが上昇しているユニットを破壊');
  const [target] = await EffectHelper.pickUnit(
    stack,
    owner,
    boostedOpponent(stack),
    '破壊するユニットを選択してください'
  );
  Effect.break(stack, self, target);
};

// 2-3-238 ラストディゾナンス
export const effects: CardEffects = {
  // ■ラストディゾナンス
  // （このインターセプトは5回使用すると捨札にいく）
  // あなたのユニットがフィールドに出た時、またあなたのユニットが破壊された時、BPが一時的に上昇している対戦相手のユニットを1体選ぶ。それを破壊する。
  checkDrive: stack => stack.source === stack.processing.owner && canDestroy(stack),
  onDrive: destroy,

  checkBreak: stack =>
    stack.target instanceof Unit &&
    stack.target.owner === stack.processing.owner &&
    canDestroy(stack),
  onBreak: destroy,
};
