import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

export const effects: CardEffects = {
  // ■選略・真夜中の蜃気楼
  // あなたのユニットがプレイヤーアタックに成功した時、以下の効果から1つを選び発動する。
  // ①：対戦相手のユニットを1体選ぶ。それに4000ダメージを与える。
  // ②：対戦相手の全てのユニットに2000ダメージを与える。
  checkPlayerAttack: (stack: StackWithCard): boolean => {
    const owner = stack.processing.owner;
    return (
      stack.source instanceof Unit &&
      stack.source.owner.id === owner.id &&
      owner.opponent.field.length > 0
    );
  },

  onPlayerAttack: async (stack: StackWithCard): Promise<void> => {
    const self = stack.processing;
    const owner = self.owner;
    const choice = await EffectHelper.choice(stack, owner, '選略・真夜中の蜃気楼', [
      {
        id: '1',
        description: '4000ダメージ',
        condition: EffectHelper.isUnitSelectable(stack.core, 'opponents', owner),
      },
      { id: '2', description: '敵全体に2000ダメージ' },
    ]);

    switch (choice) {
      case '1': {
        await System.show(stack, '選略・真夜中の蜃気楼', '4000ダメージ');
        const [target] = await EffectHelper.pickUnit(
          stack,
          owner,
          'opponents',
          'ダメージを与えるユニットを選択してください'
        );
        Effect.damage(stack, self, target, 4000);
        break;
      }
      case '2': {
        await System.show(stack, '選略・真夜中の蜃気楼', '敵全体に2000ダメージ');
        [...owner.opponent.field].forEach(unit => Effect.damage(stack, self, unit, 2000));
        break;
      }
    }
  },
};
