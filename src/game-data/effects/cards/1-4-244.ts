import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-244 命の秤
export const effects: CardEffects = {
  // ■選告・命の秤
  // 対戦相手のユニットがフィールドに出た時、対戦相手は以下の効果から1つを選び発動する。
  // ①：フィールドに出たユニットにターン終了時まで【攻撃禁止】を与える。
  // ②：フィールドに出たユニットに【スピードムーブ】を与える。対戦相手に1ライフダメージを与える。
  checkDrive: stack =>
    stack.source === stack.processing.owner.opponent &&
    EffectHelper.presence(stack, stack.target) === 'present',
  onDrive: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    if (!(stack.target instanceof Unit)) return;

    const choice = await EffectHelper.choice(stack, owner.opponent, '選告・命の秤', [
      { id: '1', description: 'フィールドに出たユニットに【攻撃禁止】を付与' },
      {
        id: '2',
        description: 'フィールドに出たユニットに【スピードムーブ】を付与\n1ライフダメージ',
      },
    ]);
    switch (choice) {
      case '1': {
        await System.show(stack, '選告・命の秤', 'フィールドに出たユニットに【攻撃禁止】を付与');
        Effect.keyword(stack, self, stack.target, '攻撃禁止', { event: 'turnEnd', count: 1 });
        break;
      }
      case '2': {
        await System.show(
          stack,
          '選告・命の秤',
          'フィールドに出たユニットに【スピードムーブ】を付与\n1ライフダメージ'
        );
        Effect.speedMove(stack, stack.target);
        Effect.modifyLife(stack, self, owner.opponent, -1);
        break;
      }
    }
  },
};
