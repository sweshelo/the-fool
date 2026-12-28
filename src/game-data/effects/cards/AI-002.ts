import type { CardEffects, StackWithCard } from '../schema/types';
import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import { selectable } from '../engine/festival';

// AI-002 火吹きトカゲ
// ■ひとくち火炎放射
// このユニットがフィールドに出た時、あなたのトリガーゾーンにカードが2枚以上ある場合、対戦相手のユニットを1体選ぶ。それに3000ダメージを与える。
export const effects: CardEffects = {
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (owner.trigger.length < 2 || !selectable(stack, 'opponents')) return;
    await System.show(stack, 'ひとくち火炎放射', '3000ダメージ');
    const [unit] = await EffectHelper.pickUnit(
      stack,
      owner,
      'opponents',
      'ダメージを与えるユニット'
    );
    Effect.damage(stack, self, unit, 3000);
  },
};
