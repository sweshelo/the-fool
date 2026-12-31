import { type Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-204 シルフの空士
export const effects: CardEffects = {
  // ■ジェネレイト＜ウィルス・炎＞
  // このユニットがフィールドに出た時、あなたのフィールドにいる【ウィルス】ユニットを除外する。その後、あなたのフィールドにユニットが4体以下の場合、あなたのフィールドに＜ウィルス・炎＞を1体【特殊召喚】する。そうした場合、このユニットに【無我の境地】を与える。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (!EffectHelper.isVirusInjectable(owner)) return;

    await System.show(
      stack,
      'ジェネレイト＜ウィルス・炎＞',
      '＜ウィルス・炎＞を【特殊召喚】\n【無我の境地】を得る'
    );
    await EffectTemplate.virusInject(stack, owner, '＜ウィルス・炎＞');
    Effect.keyword(stack, self, self, '無我の境地');
  },
};
