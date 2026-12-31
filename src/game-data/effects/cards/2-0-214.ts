import { type Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-214 月弓のセレーネ
export const effects: CardEffects = {
  // ■選略・力をやるぜ！
  // このユニットがフィールドに出た時、以下の効果から1つを選び発動する。
  // ①：このユニットの基本BPを+4000する。
  // ②：あなたの全てのユニットの基本BPを+1000する。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const choice = await EffectHelper.choice(stack, owner, '選略・力をやるぜ！', [
      { id: '1', description: '自身の基本BP+4000' },
      { id: '2', description: '自ユニット全体の基本BP+1000' },
    ]);
    switch (choice) {
      case '1': {
        await System.show(stack, '選略・力をやるぜ！', '自身の基本BP+4000');
        Effect.modifyBP(stack, self, self, 4000, { isBaseBP: true });
        break;
      }
      case '2': {
        await System.show(stack, '選略・力をやるぜ！', '自ユニット全体の基本BP+1000');
        for (const target of owner.field)
          Effect.modifyBP(stack, self, target, 1000, { isBaseBP: true });
        break;
      }
    }
  },
};
