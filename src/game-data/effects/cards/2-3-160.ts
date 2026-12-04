import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

const getCandidates = (stack: StackWithCard): Unit[] =>
  stack.processing.owner.trash.filter(
    (card): card is Unit => card instanceof Unit && card.catalog.cost <= 3
  );

export const effects: CardEffects = {
  // ■晩餐怪
  // ［▲3］対戦相手のターン開始時、あなたの紫ゲージが3以上の場合、あなたの捨札にあるコスト3以下のユニットを4体まで【特殊召喚】し、デスカウンター［1］を与える。あなたの紫ゲージを-3する。
  checkTurnStart: (stack: StackWithCard): boolean => {
    const owner = stack.processing.owner;
    return (
      stack.source.id === owner.opponent.id &&
      (owner.purple ?? 0) >= 3 &&
      owner.field.length < stack.core.room.rule.player.max.field &&
      getCandidates(stack).length > 0
    );
  },

  onTurnStart: async (stack: StackWithCard): Promise<void> => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(
      stack,
      '晩餐怪',
      '捨札から【特殊召喚】\nデスカウンター[1]を与える\n紫ゲージ-3'
    );

    const candidates = getCandidates(stack);
    const count = Math.min(
      4,
      candidates.length,
      stack.core.room.rule.player.max.field - owner.field.length
    );
    const targets = await EffectHelper.selectCard(
      stack,
      owner,
      candidates,
      '【特殊召喚】するユニットを選択',
      count
    );
    for (const target of targets) {
      const summoned = await Effect.summon(stack, self, target);
      if (summoned) Effect.death(stack, self, summoned, 1);
    }

    await Effect.modifyPurple(stack, self, owner, -3);
  },
};
