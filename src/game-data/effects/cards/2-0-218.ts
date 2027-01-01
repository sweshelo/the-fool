import { type Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-218 樹海のドリアード
export const effects: CardEffects = {
  // ■選略・紫葉の海
  // このユニットがフィールドに出た時、以下の効果から1つを選び発動する。
  // ①：あなたの紫ゲージを+1する。
  // ②：<span class="font_p">［▲1］</span>あなたの紫ゲージが1以上の場合、このユニットの基本BPを+1000し、【秩序の盾】を与える。あなたの紫ゲージを-1する。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const choice = await EffectHelper.choice(stack, owner, '選略・紫葉の海', [
      { id: '1', description: '紫ゲージ+1' },
      {
        id: '2',
        description: '基本BP+1000\n【秩序の盾】を得る\n紫ゲージ-1',
        condition: (owner.purple ?? 0) >= 1,
      },
    ]);
    switch (choice) {
      case '1': {
        await System.show(stack, '選略・紫葉の海', '紫ゲージ+1');
        await Effect.modifyPurple(stack, self, owner, 1);
        break;
      }
      case '2': {
        await System.show(stack, '選略・紫葉の海', '基本BP+1000\n【秩序の盾】を得る\n紫ゲージ-1');
        Effect.modifyBP(stack, self, self, 1000, { isBaseBP: true });
        Effect.keyword(stack, self, self, '秩序の盾');
        await Effect.modifyPurple(stack, self, owner, -1);
        break;
      }
    }
  },
};
