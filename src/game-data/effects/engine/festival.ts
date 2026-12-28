import { Unit } from '@/package/core/class/card';
import type { StackWithCard } from '../schema/types';
import { EffectHelper } from './helper';
import type { UnitPickFilter } from './helper/types';

// bounceの解決時点では手札への移動はまだ予約状態。
export function returningToHand(unit: Unit) {
  return (
    unit.leaving?.destination === 'hand' &&
    !unit.isCopy &&
    !unit.catalog.species?.includes('ウィルス') &&
    unit.owner.hand.length < unit.owner.core.room.rule.player.max.hand
  );
}

export function battlePair(stack: StackWithCard) {
  const { source, target } = stack;
  if (
    !(source instanceof Unit && target instanceof Unit) ||
    EffectHelper.presence(stack, source) !== 'present' ||
    EffectHelper.presence(stack, target) !== 'present'
  )
    return;
  return source.owner === stack.processing.owner
    ? { ally: source, enemy: target }
    : { ally: target, enemy: source };
}

export function selectable(stack: StackWithCard, filter: UnitPickFilter) {
  return EffectHelper.isUnitSelectable(stack.core, filter, stack.processing.owner);
}

// 「N体まで」は1体目の選択後、残りを選ばずに確定できる。
export async function pickUpTo(
  stack: StackWithCard,
  filter: (unit: Unit) => boolean,
  title: string,
  count: number
) {
  const owner = stack.processing.owner;
  const chosen: Unit[] = [];
  const available = (unit: Unit) => !unit.leaving && filter(unit) && !chosen.includes(unit);
  while (chosen.length < count && selectable(stack, available)) {
    if (
      chosen.length &&
      (await EffectHelper.choice(stack, owner, title, [
        { id: 'next', description: 'もう1体選ぶ' },
        { id: 'done', description: '選択を終了' },
      ])) !== 'next'
    )
      break;
    const [unit] = await EffectHelper.pickUnit(stack, owner, available, title);
    chosen.push(unit);
  }
  return chosen;
}
