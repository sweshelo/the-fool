import { type Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-1-021 月桂の酒呑童子
export const effects: CardEffects = {
  // ■選告・溢れる酒池
  // このユニットがフィールドに出た時、対戦相手は以下の効果から1つを選び発動する。
  // ①：このユニットの基本BPを+2000し、あなたの紫ゲージを+1する。
  // ②：あなたはインターセプトカードを1枚引く。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const choice = await EffectHelper.choice(stack, owner.opponent, '選告・溢れる酒池', [
      { id: '1', description: '基本BP+2000\n紫ゲージ+1' },
      {
        id: '2',
        description: 'インターセプトカードを1枚引く',
        condition: owner.hand.length < stack.core.room.rule.player.max.hand,
      },
    ]);
    switch (choice) {
      case '1': {
        await System.show(stack, '選告・溢れる酒池', '基本BP+2000\n紫ゲージ+1');
        Effect.modifyBP(stack, self, self, 2000, { isBaseBP: true });
        await Effect.modifyPurple(stack, self, owner, 1);
        break;
      }
      case '2': {
        await System.show(stack, '選告・溢れる酒池', 'インターセプトカードを1枚引く');
        EffectTemplate.reinforcements(stack, owner, { type: ['intercept'] });
        break;
      }
    }
  },
};
