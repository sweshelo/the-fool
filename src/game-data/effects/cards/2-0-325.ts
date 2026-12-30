import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-325 紫鷹丸
export const effects: CardEffects = {
  // ■紫影陣
  // あなたの【侍】ユニットがフィールドに出た時、あなたの紫ゲージを+1する。
  // あなたの【侍】ユニットが戦闘した時、それの基本BPを+［あなたの紫ゲージの数×500］する。
  onDrive: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (
      stack.source !== owner ||
      !(stack.target instanceof Unit) ||
      !stack.target.catalog.species?.includes('侍')
    )
      return;
    await System.show(stack, '紫影陣', '紫ゲージ+1');
    await Effect.modifyPurple(stack, self, owner, 1);
  },

  onBattle: async (stack: StackWithCard<Unit>) => {
    const owner = stack.processing.owner;
    const battle = EffectHelper.battleUnits(stack);
    const purple = owner.purple ?? 0;
    if (!battle?.own.catalog.species?.includes('侍') || !purple) return;
    await System.show(stack, '紫影陣', '戦闘中の味方の基本BP+[紫ゲージ×500]');
    Effect.modifyBP(stack, stack.processing, battle.own, purple * 500, { isBaseBP: true });
  },
};
