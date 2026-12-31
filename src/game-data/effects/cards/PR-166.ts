import { type Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-166 ヴァンパイアレディ
export const effects: CardEffects = {
  // ■選略・ソウルスクリーマー
  // このユニットがフィールドに出た時、以下の効果から1つを選び発動する。
  // ①：効果なし
  // ②：あなたのトリガーゾーンにあるカードを2枚ランダムで破壊する。そうした場合、対戦相手のユニットからランダムで2体に5000ダメージを与える。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (owner.trigger.length < 2 || !owner.opponent.field.some(unit => !unit.leaving)) return;
    const choice = await EffectHelper.choice(stack, owner, '選略・ソウルスクリーマー', [
      { id: '1', description: '効果なし' },
      { id: '2', description: '自分のトリガーゾーンを2枚破壊\n相手ユニット2体に5000ダメージ' },
    ]);
    if (choice !== '2') return;

    await System.show(stack, '選略・ソウルスクリーマー', '相手ユニット2体に5000ダメージ');
    for (const card of EffectHelper.random(owner.trigger, 2)) Effect.break(stack, self, card);
    for (const target of EffectHelper.random(
      owner.opponent.field.filter(unit => !unit.leaving),
      2
    ))
      Effect.damage(stack, self, target, 5000);
  },
};
