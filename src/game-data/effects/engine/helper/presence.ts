import type { StackWithCard } from '../../schema/types';
import { Unit, type Card } from '@/package/core/class/card';
import type { Player } from '@/package/core/class/Player';
import type { Stack } from '@/package/core/class/stack';

/**
 * Stack の source / target となったユニットの、解決時点での状態
 * - present: Stack 生成時と同一個体のままフィールドに存在し、離脱予定もない
 * - leaving: Stack 生成時と同一個体のままフィールドに存在するが、フィールドを離れることが確定している
 * - gone:    フィールドを離れた (再びフィールドに出ていても、別個体として扱う)
 */
export type Presence = 'present' | 'leaving' | 'gone';

export function helperPresence(
  stack: Stack,
  target: Card | Player | undefined
): Presence | undefined {
  if (!(target instanceof Unit)) return undefined;

  const generation =
    stack.target instanceof Unit && stack.target.id === target.id
      ? stack.targetGeneration
      : stack.source instanceof Unit && stack.source.id === target.id
        ? stack.sourceGeneration
        : undefined;
  if (generation === undefined) return undefined;

  if (target.generation !== generation) return 'gone';
  if (!target.owner.field.some(unit => unit.id === target.id)) return 'gone';
  return target.leaving ? 'leaving' : 'present';
}

// bounceの解決時点では手札への移動はまだ予約状態。
export function helperReturningToHand(unit: Unit) {
  return (
    unit.leaving?.destination === 'hand' &&
    !unit.isCopy &&
    !unit.catalog.species?.includes('ウィルス') &&
    unit.owner.hand.length < unit.owner.core.room.rule.player.max.hand
  );
}

export function helperBattlePair(stack: StackWithCard) {
  const { source, target } = stack;
  if (
    !(source instanceof Unit && target instanceof Unit) ||
    helperPresence(stack, source) !== 'present' ||
    helperPresence(stack, target) !== 'present'
  )
    return;
  return source.owner === stack.processing.owner
    ? { ally: source, enemy: target }
    : { ally: target, enemy: source };
}
