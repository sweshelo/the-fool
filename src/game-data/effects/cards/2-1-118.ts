import { Card, type Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-1-118 哀音ヘイムダル
export const effects: CardEffects = {
  // 【セレクトハック】
  // ■哀音の反響
  // このユニットが対戦相手の効果によってダメージを受けた時、対戦相手のユニットを1体選ぶ。それの基本BPを-3000する。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    await System.show(stack, 'セレクトハック', 'このユニットを選ばなければならない');
    Effect.keyword(stack, self, self, 'セレクトハック');
  },

  onDamageSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (
      stack.option?.type !== 'damage' ||
      stack.option.cause !== 'effect' ||
      stack.option.value <= 0 ||
      !(stack.source instanceof Card) ||
      stack.source.owner !== owner.opponent ||
      !EffectHelper.isUnitSelectable(stack.core, 'opponents', owner)
    )
      return;

    await System.show(stack, '哀音の反響', '基本BP-3000');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      'opponents',
      '基本BPを下げるユニットを選択してください'
    );
    Effect.modifyBP(stack, self, target, -3000, { isBaseBP: true });
  },
};
