import type { Unit } from '@/package/core/class/card';
import { EffectHelper, EffectTemplate } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-1-019 スポアガール
export const effects: CardEffects = {
  // ■援軍／珍獣
  // このユニットがフィールドに出た時、【珍獣】ユニットのカードを1枚ランダムで手札に加える。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    await EffectHelper.combine(stack, [
      {
        title: '援軍／珍獣',
        description: '【珍獣】ユニットを1枚引く',
        effect: () =>
          EffectTemplate.reinforcements(stack, stack.processing.owner, { species: '珍獣' }),
      },
      {
        title: 'サポーター／珍獣',
        description: '味方の【珍獣】のBP+1000',
        effect: () => {}, // BP補正は fieldEffect で適用
      },
    ]);
  },

  // ■サポーター／珍獣
  // あなたの【珍獣】ユニットのBPを+1000する。
  fieldEffect: stack => EffectTemplate.supporter(stack, '珍獣', 1000),
};
