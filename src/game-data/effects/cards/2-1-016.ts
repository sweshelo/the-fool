import { type Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-1-016 シザーヘッド
export const effects: CardEffects = {
  // ■選告・深緑の魔素
  // このユニットがフィールドに出た時、対戦相手は以下の効果から1つを選び発動する。
  // ①：あなたのCPを+2する。
  // ②：あなたの全てのユニットの基本BPを+2000する。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const choice = await EffectHelper.choice(stack, owner.opponent, '選告・深緑の魔素', [
      { id: '1', description: 'CP+2' },
      { id: '2', description: '自ユニット全体の基本BP+2000' },
    ]);
    switch (choice) {
      case '1': {
        await System.show(stack, '選告・深緑の魔素', 'CP+2');
        Effect.modifyCP(stack, self, owner, 2);
        break;
      }
      case '2': {
        await System.show(stack, '選告・深緑の魔素', '自ユニット全体の基本BP+2000');
        for (const target of owner.field)
          Effect.modifyBP(stack, self, target, 2000, { isBaseBP: true });
        break;
      }
    }
  },
};
