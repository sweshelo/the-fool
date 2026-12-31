import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-053 火炎の咆哮
export const effects: CardEffects = {
  // ■火炎の咆哮
  // あなたのユニットがフィールドに出た時、対戦相手のフィールドにいる【ウィルス】ユニットを除外する。その後、対戦相手のフィールドにユニットが4体以下の場合、対戦相手のフィールドに＜ウィルス・炎＞を1体【特殊召喚】する。そうした場合、ターン終了時までフィールドに出たユニットに【スピードムーブ】を与える。
  checkDrive: stack => {
    const owner = stack.processing.owner;
    return (
      stack.source === owner &&
      EffectHelper.isVirusInjectable(owner.opponent) &&
      EffectHelper.presence(stack, stack.target) === 'present'
    );
  },
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    if (!(stack.target instanceof Unit)) return;

    await System.show(
      stack,
      '火炎の咆哮',
      '＜ウィルス・炎＞を特殊召喚\n登場したユニットに【スピードムーブ】を付与'
    );
    await EffectTemplate.virusInject(stack, owner.opponent, '＜ウィルス・炎＞');
    Effect.speedMove(stack, stack.target);
  },
};
