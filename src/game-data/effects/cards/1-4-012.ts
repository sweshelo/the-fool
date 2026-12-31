import { type Unit } from '@/package/core/class/card';
import { EffectHelper, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-012 司令官テイアー
export const effects: CardEffects = {
  // ■フォース＜ウィルス・縛＞
  // このユニットがフィールドに出た時、対戦相手のフィールドにいる【ウィルス】ユニットを除外する。その後、対戦相手のフィールドにユニットが4体以下の場合、対戦相手のフィールドに＜ウィルス・縛＞を1体【特殊召喚】する。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const owner = stack.processing.owner;
    if (!EffectHelper.isVirusInjectable(owner.opponent)) return;

    await System.show(stack, 'フォース＜ウィルス・縛＞', '＜ウィルス・縛＞を【特殊召喚】');
    await EffectTemplate.virusInject(stack, owner.opponent, '＜ウィルス・縛＞');
  },
};
