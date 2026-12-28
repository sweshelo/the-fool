import type { CardEffects, StackWithCard } from '../schema/types';
import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';

// AI-002 火吹きトカゲ
// ■ひとくち火炎放射
// このユニットがフィールドに出た時、あなたのトリガーゾーンにカードが2枚以上ある場合、対戦相手のユニットを1体選ぶ。それに3000ダメージを与える。
export const effects: CardEffects = {
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (owner.trigger.length < 2 || !EffectHelper.isUnitSelectable(stack.core, 'opponents', owner))
      return;
    await System.show(stack, 'ひとくち火炎放射', '3000ダメージ');
    const [unit] = await EffectHelper.pickUnit(
      stack,
      owner,
      'opponents',
      'ダメージを与えるユニットを選んでください。'
    );
    Effect.damage(stack, self, unit, 3000);
  },
};
