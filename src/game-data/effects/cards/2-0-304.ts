import { type Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-304 オロバス
export const effects: CardEffects = {
  // ■選略・浪速のアイアンホース
  // このユニットがフィールドに出た時、以下の効果から1つを選び発動する。
  // ①：このユニットに【スピードムーブ】を与える。
  // ②：このユニットの基本BPを+［あなたのフィールドにいる【悪魔】×2000］する。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const bonus = owner.field.filter(unit => unit.catalog.species?.includes('悪魔')).length * 2000;

    const choice = await EffectHelper.choice(stack, owner, '選略・浪速のアイアンホース', [
      { id: '1', description: '【スピードムーブ】を得る' },
      { id: '2', description: '基本BP+[【悪魔】×2000]', condition: bonus > 0 },
    ]);
    switch (choice) {
      case '1': {
        await System.show(stack, '選略・浪速のアイアンホース', '【スピードムーブ】を得る');
        Effect.speedMove(stack, self);
        break;
      }
      case '2': {
        await System.show(stack, '選略・浪速のアイアンホース', '基本BP+[【悪魔】×2000]');
        Effect.modifyBP(stack, self, self, bonus, { isBaseBP: true });
        break;
      }
    }
  },
};
