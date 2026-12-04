import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-1-024 リザードルード
export const effects: CardEffects = {
  // ■選略・水月戦法
  // このユニットがフィールドに出た時、以下の効果から1つを選び発動する。
  // ①：効果なし
  // ②：あなたのトリガーゾーンにあるカードをランダムで2枚破壊する。そうした場合、対戦相手のBPが最も高いユニットからランダムで1体に10000ダメージを与える。
  onDriveSelf: async (stack: StackWithCard<Unit>): Promise<void> => {
    const self = stack.processing;
    const owner = self.owner;

    const choice = await EffectHelper.choice(stack, owner, '選略・水月戦法', [
      { id: '1', description: '効果なし' },
      {
        id: '2',
        description: 'トリガーゾーンを2枚破壊\nBPが最も高いユニットに10000ダメージ',
        condition: owner.trigger.length >= 2,
      },
    ]);

    if (choice !== '2') return;

    await System.show(
      stack,
      '選略・水月戦法',
      'トリガーゾーンを2枚破壊\nBPが最も高いユニットに10000ダメージ'
    );
    EffectHelper.random(owner.trigger, 2).forEach(card => Effect.break(stack, self, card));

    const opponentField = owner.opponent.field;
    if (opponentField.length === 0) return;
    const maxBP = Math.max(...opponentField.map(unit => unit.currentBP));
    const [target] = EffectHelper.random(opponentField.filter(unit => unit.currentBP === maxBP));
    if (target) Effect.damage(stack, self, target, 10000);
  },
};
