import type { CardEffects, StackWithCard } from '../schema/types';
import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';

// AI-013 大時計の番兵
// ■定刻巡回
// あなたのターン終了時、対戦相手のフィールドに行動済ユニットが2体以上いる場合、このユニットの行動権を回復する。
// ■鐘楼の見張り
// このユニットがブロックした時、対戦相手のユニットを1体選ぶ。それの行動権を消費する。
export const effects: CardEffects = {
  onTurnEnd: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const opponent = owner.opponent;
    if (stack.source !== owner || opponent.field.filter(unit => !unit.active).length < 2) return;
    await System.show(stack, '定刻巡回', '行動権を回復');
    Effect.activate(stack, self, self, true);
  },
  onBlockSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (!EffectHelper.isUnitSelectable(stack.core, 'opponents', owner)) return;
    await System.show(stack, '鐘楼の見張り', '行動権を消費');
    const [unit] = await EffectHelper.pickUnit(
      stack,
      owner,
      'opponents',
      '行動権を消費するユニットを選んでください。'
    );
    Effect.activate(stack, self, unit, false);
  },
};
