import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';
import { PermanentEffect } from '@/game-data/effects/engine/permanent';

export const effects: CardEffects = {
  // ■メタモルフォシス
  // ［▲2］このユニットがフィールドに出た時、あなたの紫ゲージが2以上で、対戦相手のフィールドにユニットが4体以下の場合、対戦相手のユニットからランダムで1体をデッキに戻し、対戦相手のフィールドに［カエル］を【特殊召喚】する。そうした場合、あなたの紫ゲージを-2する。
  onDriveSelf: async (stack: StackWithCard<Unit>): Promise<void> => {
    const self = stack.processing;
    const owner = self.owner;
    const opponent = owner.opponent;
    if ((owner.purple ?? 0) < 2 || opponent.field.length === 0 || opponent.field.length > 4) return;

    await System.show(
      stack,
      'メタモルフォシス',
      'デッキに戻す\n[カエル]を【特殊召喚】\n紫ゲージ-2'
    );
    EffectHelper.random(opponent.field, 1).forEach(unit =>
      Effect.bounce(stack, self, unit, 'deck')
    );
    await Effect.summon(stack, self, new Unit(opponent, 'カエル'));
    await Effect.modifyPurple(stack, self, owner, -2);
  },

  // ■麗艶なる魔性
  // 対戦相手のフィールドにユニットが4体以上の場合、あなたの手札の【魔導士】ユニットのコストを-1する。
  fieldEffect: (stack: StackWithCard<Unit>): void => {
    PermanentEffect.mount(stack.processing, {
      targets: ['owns', 'hand'],
      effect: (target, source) => Effect.modifyCost(target, -1, { source }),
      condition: target =>
        stack.processing.owner.opponent.field.length >= 4 &&
        (target.catalog.type === 'unit' || target.catalog.type === 'advanced_unit') &&
        (target.catalog.species?.includes('魔導士') ?? false),
      effectCode: '麗艶なる魔性',
    });
  },
};
