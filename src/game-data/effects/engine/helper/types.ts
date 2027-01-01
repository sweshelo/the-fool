import type { Unit } from '@/package/core/class/card';

export type UnitPickFilter = ((unit: Unit) => unknown) | 'owns' | 'opponents' | 'all';

export interface UnitPickOption {
  /** 破壊などで離脱が決まっているユニットを候補から除く（デフォルト: true） */
  excludeLeaving?: boolean;
}

export interface Choice {
  id: string;
  description: string;
  condition?: boolean;
}
