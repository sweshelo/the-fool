import type { Card } from '@/package/core/class/card';
import { Unit } from '@/package/core/class/card';
import { Effect, EffectTemplate } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';
import { System } from '../engine/system';

export const effects: CardEffects = {
  // トリガー: あなたのユニットがフィールドに出た時
  checkDrive: (stack: StackWithCard<Card>): boolean => {
    return stack.target instanceof Unit && stack.target.owner.id === stack.processing.owner.id;
  },

  onDrive: async (stack: StackWithCard<Card>): Promise<void> => {
    await System.show(stack, '巨竜の島', '【ドラゴン】を手札に加える');
    EffectTemplate.reinforcements(stack, stack.processing.owner, { species: 'ドラゴン' });
  },

  // トリガー: あなたの【ドラゴン】ユニットが戦闘した時
  checkBattle: (stack: StackWithCard<Card>): boolean => {
    const target = [stack.target, stack.source].find(
      (object): object is Unit =>
        object instanceof Unit && object.owner.id === stack.processing.owner.id
    );
    return target?.catalog.species?.includes('ドラゴン') ?? false;
  },

  onBattle: async (stack: StackWithCard<Card>): Promise<void> => {
    const target = [stack.target, stack.source].find(
      (object): object is Unit =>
        object instanceof Unit && object.owner.id === stack.processing.owner.id
    );
    if (!target) return;

    await System.show(stack, '巨竜の島', 'BP+5000');
    Effect.modifyBP(stack, stack.processing, target, 5000, {
      event: 'turnEnd',
      count: 1,
    });
  },
};
