import { Card } from './Card';
import type { Player } from '../Player';
import catalog from '@/game-data/catalog';
import { JOKER_GAUGE_AMOUNT } from '@/submodule/suit/constant/joker';

export class Joker extends Card {
  chara: string;
  cost: number;
  hasBeenInHand: boolean = false; // inHand設定で一度手札に加わったかどうか

  constructor(owner: Player, catalogId: string) {
    super(owner, catalogId);

    // Load from catalog
    const catalogEntry = catalog.get(catalogId);
    if (!catalogEntry || catalogEntry.type !== 'joker') {
      throw new Error(`Invalid joker catalogId: ${catalogId}`);
    }

    this.chara = catalogEntry.name; // JOKERカード名（例："THE HERMIT"）
    this.cost = catalogEntry.cost;
  }

  /**
   * Dynamic property: checks if this joker is available to use
   * Depends on player's gauge and canUseJoker conditions
   */
  get isAvailable(): boolean {
    try {
      const player = this.owner;
      const core = player.core;

      // このターンに使用済みならば呼び出し不可
      const hasActivatedJoker = core.histories.find(history => history.action === 'joker');

      // 手札にあるJokerはゲージチェックをスキップ（既に消費済み）
      const isInHand = player.hand.some(card => card.id === this.id);
      const hasJokerGauge = isInHand
        ? true
        : this.catalog.gauge
          ? player.joker.gauge >= JOKER_GAUGE_AMOUNT[this.catalog.gauge]
          : false;

      const hasEnoughCp = player.cp.current >= this.cost;
      const meetsConditions = this.catalog.canUseJoker?.(player, core) ?? false;

      return hasEnoughCp && meetsConditions && !hasActivatedJoker && hasJokerGauge;
    } catch {
      return false;
    }
  }

  clone(): never {
    throw new Error('Joker.clone() メソッドを呼び出すことは出来ません');
  }

  toJSON() {
    return {
      ...super.toJSON(),
      chara: this.chara,
      cost: this.cost,
      hasBeenInHand: this.hasBeenInHand,
      isAvailable: this.isAvailable,
    };
  }
}
