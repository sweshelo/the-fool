import { type Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-3-122 ONI村長
export const effects: CardEffects = {
  // ■村長からの回覧板
  // このユニットがフィールドに出た時、あなたのユニットを1体選ぶ。それに【セレクトハック】を与える。
  // ■選略・村おこし～鬼の乱～
  // あなたのターン開始時、以下の効果から1つを選び発動する。
  // ①：あなたのユニットを1体選ぶ。それの基本BPを+2000する。
  // ②：ターン終了時まであなたの全てのユニットのBPを+3000し、【狂戦士】を与える。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (!EffectHelper.isUnitSelectable(stack.core, 'owns', owner)) return;

    await System.show(stack, '村長からの回覧板', '【セレクトハック】を付与');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      'owns',
      '【セレクトハック】を与えるユニットを選択してください'
    );
    Effect.keyword(stack, self, target, 'セレクトハック');
  },

  onTurnStart: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (stack.source !== owner) return;

    const choice = await EffectHelper.choice(stack, owner, '選略・村おこし～鬼の乱～', [
      {
        id: '1',
        description: '基本BP+2000',
        condition: EffectHelper.isUnitSelectable(stack.core, 'owns', owner),
      },
      { id: '2', description: '自ユニット全体のBP+3000\n【狂戦士】を付与' },
    ]);
    switch (choice) {
      case '1': {
        await System.show(stack, '選略・村おこし～鬼の乱～', '基本BP+2000');
        const [target] = await EffectHelper.pickUnit(
          stack,
          owner,
          'owns',
          '基本BPを上げるユニットを選択してください'
        );
        Effect.modifyBP(stack, self, target, 2000, { isBaseBP: true });
        break;
      }
      case '2': {
        await System.show(
          stack,
          '選略・村おこし～鬼の乱～',
          '自ユニット全体のBP+3000\n【狂戦士】を付与'
        );
        for (const target of owner.field) {
          Effect.modifyBP(stack, self, target, 3000, { event: 'turnEnd', count: 1 });
          Effect.keyword(stack, self, target, '狂戦士', { event: 'turnEnd', count: 1 });
        }
        break;
      }
    }
  },
};
