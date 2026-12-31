import { type Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-3-201 情熱ヴァルゴ
export const effects: CardEffects = {
  // ■選略・トキ☆メキ筋肉
  // このユニットがフィールドに出た時、以下の効果から1つを選び発動する。
  // ①：対戦相手のユニットを1体選ぶ。それに2000ダメージを与える。
  // ②：あなたのCPを-3する。そうした場合、対戦相手の全てのユニットに4000ダメージを与える。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const choice = await EffectHelper.choice(stack, owner, '選略・トキ☆メキ筋肉', [
      {
        id: '1',
        description: '相手ユニットに2000ダメージ',
        condition: EffectHelper.isUnitSelectable(stack.core, 'opponents', owner),
      },
      {
        id: '2',
        description: 'CP-3\n相手全体に4000ダメージ',
        condition: owner.cp.current >= 3 && owner.opponent.field.some(unit => !unit.leaving),
      },
    ]);
    switch (choice) {
      case '1': {
        await System.show(stack, '選略・トキ☆メキ筋肉', '相手ユニットに2000ダメージ');
        const [target] = await EffectHelper.pickUnit(
          stack,
          owner,
          'opponents',
          'ダメージを与えるユニットを選択してください'
        );
        Effect.damage(stack, self, target, 2000);
        break;
      }
      case '2': {
        await System.show(stack, '選略・トキ☆メキ筋肉', 'CP-3\n相手全体に4000ダメージ');
        Effect.modifyCP(stack, self, owner, -3);
        for (const target of owner.opponent.field) Effect.damage(stack, self, target, 4000);
        break;
      }
    }
  },
};
