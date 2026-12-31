import { Card, type Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-109 夜盗クローニャ
export const effects: CardEffects = {
  // ■夜陰の泥棒猫
  // あなたのターン開始時、ラウンド数が偶数の場合、対戦相手のユニットを1体選ぶ。それの行動権を消費する。
  // ■一蓮托生
  // 対戦相手の効果によってあなたが手札を捨てた時、対戦相手のユニットを1体選ぶ。それを消滅させる。
  onTurnStart: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (
      stack.source !== owner ||
      stack.core.round % 2 !== 0 ||
      !EffectHelper.isUnitSelectable(stack.core, 'opponents', owner)
    )
      return;
    await System.show(stack, '夜陰の泥棒猫', '相手ユニットの行動権を消費');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      'opponents',
      '行動権を消費するユニットを選択してください'
    );
    Effect.activate(stack, self, target, false);
  },

  onHandes: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (
      !(stack.source instanceof Card) ||
      stack.source.owner !== owner.opponent ||
      !(stack.target instanceof Card) ||
      stack.target.owner !== owner ||
      !EffectHelper.isUnitSelectable(stack.core, 'opponents', owner)
    )
      return;
    await System.show(stack, '一蓮托生', '相手ユニットを消滅');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      'opponents',
      '消滅させるユニットを選択してください'
    );
    Effect.delete(stack, self, target);
  },
};
