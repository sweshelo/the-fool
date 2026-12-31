import type { Unit } from '@/package/core/class/card';
import type { Player } from '@/package/core/class/Player';
import type { Core } from '@/package/core';
import type { UnitPickFilter } from './types';

export function helperIsUnitSelectable(
  core: Core,
  filter: UnitPickFilter,
  selector: Player,
  count: number = 1
): boolean {
  return unitCandidates(core, filter, selector).length >= count;
}

export function unitCandidates(
  core: Core,
  filter: UnitPickFilter,
  selector: Player,
  selected: readonly Unit[] = []
): Unit[] {
  return core.players
    .flatMap(player => player.field)
    .filter(unit => {
      if (unit.leaving || unit.hasKeyword('加護') || selected.includes(unit)) return false;
      switch (filter) {
        case 'owns':
          return unit.owner.id === selector.id;
        case 'opponents':
          return unit.owner.id !== selector.id;
        case 'all':
          return true;
        default:
          return filter(unit);
      }
    });
}
