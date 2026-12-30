import type { Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-010 ポメ錦
export const effects: CardEffects = {
  // ■グロウダウン
  // このユニットがブロックした時、このユニットの基本BPを-2000する。
  // ■外無双
  // このユニットがオーバークロックした時、全てのコスト1以下のユニットを消滅させる。
  onBlockSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;

    await System.show(stack, 'グロウダウン', '基本BP-2000');
    Effect.modifyBP(stack, self, self, -2000, { isBaseBP: true });
  },

  onOverclockSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const targets = stack.core.players
      .flatMap(player => player.field)
      .filter(unit => unit.catalog.cost <= 1);
    if (!targets.length) return;
    await System.show(stack, '外無双', 'コスト1以下の全ユニットを消滅');
    for (const unit of targets) Effect.delete(stack, self, unit);
  },
};
