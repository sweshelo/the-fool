import { type Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-309 ギザンティス
export const effects: CardEffects = {
  // ■選略・福音の双鋸
  // このユニットがフィールドに出た時、以下の効果から1つを選び発動する。
  // ①：対戦相手の行動済ユニットからランダムで1体に4000ダメージを与える。
  // ②：あなたはトリガーカードを1枚引く。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const targets = owner.opponent.field.filter(unit => !unit.active);

    const choice = await EffectHelper.choice(stack, owner, '選略・福音の双鋸', [
      {
        id: '1',
        description: 'ランダムで行動済ユニット1体に4000ダメージ',
        condition: targets.length > 0,
      },
      {
        id: '2',
        description: 'トリガーカードを1枚引く',
        condition: owner.hand.length < stack.core.room.rule.player.max.hand,
      },
    ]);
    switch (choice) {
      case '1': {
        await System.show(stack, '選略・福音の双鋸', 'ランダムで行動済ユニット1体に4000ダメージ');
        const [target] = EffectHelper.random(targets);
        if (target) Effect.damage(stack, self, target, 4000);
        break;
      }
      case '2': {
        await System.show(stack, '選略・福音の双鋸', 'トリガーカードを1枚引く');
        EffectTemplate.reinforcements(stack, owner, { type: ['trigger'] });
        break;
      }
    }
  },
};
