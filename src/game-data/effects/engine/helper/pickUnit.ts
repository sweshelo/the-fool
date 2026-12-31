import type { Unit } from '@/package/core/class/card';
import type { Player } from '@/package/core/class/Player';
import type { Stack } from '@/package/core/class/stack';
import { unitCandidates } from './isUnitSelectable';
import { System } from '../system';
import type { UnitPickFilter, UnitPickOption } from './types';

export async function helperPickUnit(
  stack: Stack,
  player: Player,
  filter: UnitPickFilter,
  title: string,
  count: number = 1,
  option: UnitPickOption = {}
): Promise<[Unit, ...Unit[]]> {
  const selected: Unit[] = [];

  while (selected.length < count) {
    const candidate = unitCandidates(stack.core, filter, player, option, selected);
    if (candidate.length === 0) break;

    const selectHacked: Unit[] = candidate.filter(
      unit => unit.owner.id !== player.id && unit.hasKeyword('セレクトハック')
    );

    const items = selectHacked.length > 0 ? selectHacked : candidate;
    const [choiceId] = await System.prompt(stack, player.id, {
      title,
      type: 'unit',
      items,
    });

    const chosen = items.find(unit => unit.id === choiceId) ?? items[0];
    if (!chosen) throw new Error('対象のユニットが存在しません');

    stack.core.room.visualEffect({
      effect: 'select',
      unitId: chosen.id,
    });

    selected.push(chosen);
  }

  const [first, ...rest] = selected;
  if (first) return [first, ...rest];
  throw new Error('選択すべきユニットが見つかりませんでした');
}
