import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-111 プリムラ
export const effects: CardEffects = {
  // ■カウンター・クロック
  // あなたがプレイヤーアタックを受けるたび、ユニットを1体選ぶ。それのレベルを+1する。
  // ■サポーター／悪魔
  // あなたの【悪魔】ユニットのBPを+1000する。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    await System.show(stack, 'サポーター／悪魔', '【悪魔】のBP+1000');
  },

  fieldEffect: stack => EffectTemplate.supporter(stack, '悪魔', 1000),

  onPlayerAttack: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (stack.target !== owner) return;
    if (!EffectHelper.isUnitSelectable(stack.core, 'all', owner)) return;
    await System.show(stack, 'カウンター・クロック', 'レベル+1');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      'all',
      'レベルを上げるユニットを選択してください'
    );
    Effect.clock(stack, self, target, 1);
  },
};
