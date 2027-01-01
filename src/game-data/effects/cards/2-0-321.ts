import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-321 フンババ
export const effects: CardEffects = {
  // ■獣王に続く者
  // このユニットがフィールドに出た時、あなたの手札の【獣】ユニットのコストを-1する。
  // ■獣王の加護
  // あなたの【獣】ユニットがフィールドに出るたび、それの基本BPを+2000し、【貫通】を与える。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const beasts = stack.processing.owner.hand.filter(
      card => card instanceof Unit && card.catalog.species?.includes('獣')
    );
    if (!beasts.length) return;

    await System.show(stack, '獣王に続く者', '手札の【獣】ユニットのコスト-1');
    beasts.forEach(card => Effect.modifyCost(card, -1));
  },

  onDrive: async (stack: StackWithCard<Unit>) => {
    const { processing: self, target } = stack;
    if (
      !(target instanceof Unit) ||
      target.owner !== self.owner ||
      !target.catalog.species?.includes('獣') ||
      EffectHelper.presence(stack, target) !== 'present'
    )
      return;

    await System.show(stack, '獣王の加護', '基本BP+2000\n【貫通】を与える');
    Effect.modifyBP(stack, self, target, 2000, { isBaseBP: true });
    Effect.keyword(stack, self, target, '貫通');
  },
};
