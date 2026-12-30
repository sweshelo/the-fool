import type { Unit } from '@/package/core/class/card';
import { EffectHelper, EffectTemplate } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-1-009 ストライクナース
export const effects: CardEffects = {
  // ■援軍／天使
  // このユニットがフィールドに出た時、【天使】ユニットのカードを1枚ランダムで手札に加える。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    await EffectHelper.combine(stack, [
      {
        title: '援軍／天使',
        description: '【天使】ユニットを1枚引く',
        effect: () =>
          EffectTemplate.reinforcements(stack, stack.processing.owner, { species: '天使' }),
      },
      {
        title: 'サポーター／天使',
        description: '味方の【天使】のBP+1000',
        effect: () => {}, // BP補正は fieldEffect で適用
      },
    ]);
  },

  // ■サポーター／天使
  // あなたの【天使】ユニットのBPを+1000する。
  fieldEffect: stack => EffectTemplate.supporter(stack, '天使', 1000),
};
