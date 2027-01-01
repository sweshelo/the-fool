import { Unit } from '@/package/core/class/card';
import { Color } from '@/submodule/suit/constant/color';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-2-043 無常の燐火
export const effects: CardEffects = {
  // ■選略・無常の燐火
  // あなたの赤属性ユニットがフィールドに出た時、以下の効果から1つを選び発動する。
  // ①：フィールドに出たユニットのレベルを+1する。
  // ②：フィールドに出たユニットと対戦相手のユニットからランダムで1体に5000ダメージを与える。
  checkDrive: stack => {
    const owner = stack.processing.owner;
    return (
      stack.source === owner &&
      stack.target instanceof Unit &&
      stack.target.catalog.color === Color.RED &&
      EffectHelper.presence(stack, stack.target) === 'present' &&
      (stack.target.lv < 3 || owner.opponent.field.length > 0)
    );
  },
  onDrive: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    if (!(stack.target instanceof Unit)) return;
    const targets = owner.opponent.field;

    const choice = await EffectHelper.choice(stack, owner, '選略・無常の燐火', [
      {
        id: '1',
        description: 'フィールドに出たユニットのレベル+1',
        condition: stack.target.lv < 3,
      },
      {
        id: '2',
        description: 'フィールドに出たユニットとランダムで相手ユニット1体に5000ダメージ',
        condition: targets.length > 0,
      },
    ]);
    switch (choice) {
      case '1': {
        await System.show(stack, '選略・無常の燐火', 'フィールドに出たユニットのレベル+1');
        Effect.clock(stack, self, stack.target, 1);
        break;
      }
      case '2': {
        await System.show(
          stack,
          '選略・無常の燐火',
          'フィールドに出たユニットとランダムで相手ユニット1体に5000ダメージ'
        );
        const [target] = EffectHelper.random(targets);
        Effect.damage(stack, self, stack.target, 5000);
        if (target) Effect.damage(stack, self, target, 5000);
        break;
      }
    }
  },
};
