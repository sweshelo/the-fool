import { type Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-3-003 朱雪のマキ
export const effects: CardEffects = {
  // ■因果煌炎
  // このユニットがフィールドに出た時、対戦相手のユニットを1体選ぶ。それに［あなたの受けているライフダメージ×1000］ダメージを与える。この効果でユニットを破壊した場合、対戦相手のトリガーゾーンにあるカードを1枚ランダムで破壊する。
  // ■瞬風烈火
  // このユニットがオーバークロックした時、対戦相手のトリガーゾーンにあるカードを1枚ランダムで破壊する。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const damage = (owner.life.max - owner.life.current) * 1000;
    if (!damage || !EffectHelper.isUnitSelectable(stack.core, 'opponents', owner)) return;

    await System.show(
      stack,
      '因果煌炎',
      `相手ユニットに${damage}ダメージ\n破壊した場合、相手のトリガーゾーンを1枚破壊`
    );
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      'opponents',
      'ダメージを与えるユニットを選択してください'
    );
    if (Effect.damage(stack, self, target, damage)) {
      const [card] = EffectHelper.random(owner.opponent.trigger);
      if (card) Effect.break(stack, self, card);
    }
  },

  onOverclockSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const [card] = EffectHelper.random(owner.opponent.trigger);
    if (!card) return;

    await System.show(stack, '瞬風烈火', '相手のトリガーゾーンを1枚破壊');
    Effect.break(stack, self, card);
  },
};
