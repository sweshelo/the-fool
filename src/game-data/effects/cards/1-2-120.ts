import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-2-120 魅惑のトリア
export const effects: CardEffects = {
  // ■カウンター・クロック
  // あなたがプレイヤーアタックを受けるたび、ユニットを1体選ぶ。それのレベルを+1する。
  // ■魅惑のドリンク
  // このユニットがクロックアップするたび、あなたのユニットを1体選ぶ。それに【貫通】を与える。
  onPlayerAttack: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (stack.target !== owner) return;
    const filter = (unit: Unit) => !unit.leaving && unit.lv < 3;
    if (!EffectHelper.isUnitSelectable(stack.core, filter, owner)) return;
    await System.show(stack, 'カウンター・クロック', 'レベル+1');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      filter,
      'レベルを上げるユニットを選択してください'
    );
    Effect.clock(stack, self, target, 1);
  },

  onClockupSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;

    const filter = (unit: Unit) => !unit.leaving && unit.owner === owner;
    if (!EffectHelper.isUnitSelectable(stack.core, filter, owner)) return;
    await System.show(stack, '魅惑のドリンク', '味方1体に【貫通】を与える');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      filter,
      '【貫通】を与えるユニットを選択してください'
    );
    Effect.keyword(stack, self, target, '貫通');
  },
};
