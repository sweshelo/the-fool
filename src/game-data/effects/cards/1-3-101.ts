import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-101 ブレイズシューター
export const effects: CardEffects = {
  // ■カウンター・クロック
  // あなたがプレイヤーアタックを受けるたび、ユニットを1体選ぶ。それのレベルを+1する。
  // ■朱弓の射手
  // あなたのユニットが戦闘で勝利するたび、対戦相手のトリガーゾーンにあるカードを1枚ランダムで破壊する。
  onPlayerAttack: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (
      stack.target !== owner ||
      !EffectHelper.isUnitSelectable(stack.core, unit => !unit.leaving && unit.lv < 3, owner)
    )
      return;

    await System.show(stack, 'カウンター・クロック', 'ユニットのレベル+1');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => !unit.leaving && unit.lv < 3,
      'レベルを上げるユニットを選択してください'
    );
    Effect.clock(stack, self, target, 1);
  },

  onWin: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (!(stack.target instanceof Unit) || stack.target.owner !== owner) return;
    const [card] = EffectHelper.random(owner.opponent.trigger);
    if (!card) return;

    await System.show(stack, '朱弓の射手', '相手のトリガーゾーンを1枚破壊');
    Effect.break(stack, self, card);
  },
};
