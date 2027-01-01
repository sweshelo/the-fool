import { type Card, type Unit, Evolve, Intercept } from '@/package/core/class/card';
import { Color } from '@/submodule/suit/constant/color';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

const canSummon = (card: Card): card is Unit =>
  EffectHelper.isUnit(card, true) && card.catalog.cost === 3 && card.catalog.color === Color.BLUE;

// 2-2-015 英魂のレオ
export const effects: CardEffects = {
  // ■魔術救済
  // このユニットがフィールドに出た時、あなたは捨札にあるインターセプトカードを1枚ランダムで手札に加える。
  // ■選略・伝染する豪気
  // このユニットが破壊された時、以下の効果から1つを選び発動する。
  // ①：あなたの捨札にある進化ユニット以外のコスト3の青属性のユニットをランダムで1体【特殊召喚】する。
  // ②：あなたの捨札にある進化ユニットを1枚選ぶ。それを手札に加え、コストを-1する。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const [card] = EffectHelper.random(owner.trash.filter(card => card instanceof Intercept));
    if (!card || owner.hand.length >= stack.core.room.rule.player.max.hand) return;

    await System.show(stack, '魔術救済', '捨札からインターセプトカードを1枚回収');
    Effect.move(stack, self, card, 'hand');
  },

  onBreakSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const evolves = owner.trash.filter(card => card instanceof Evolve);

    const choice = await EffectHelper.choice(stack, owner, '選略・伝染する豪気', [
      {
        id: '1',
        description: '捨札からコスト3の青属性ユニットを【特殊召喚】',
        condition:
          owner.field.length < stack.core.room.rule.player.max.field && owner.trash.some(canSummon),
      },
      {
        id: '2',
        description: '捨札から進化ユニットを1枚回収\nコスト-1',
        condition: owner.hand.length < stack.core.room.rule.player.max.hand && evolves.length > 0,
      },
    ]);
    switch (choice) {
      case '1': {
        await System.show(
          stack,
          '選略・伝染する豪気',
          '捨札からコスト3の青属性ユニットを【特殊召喚】'
        );
        const [target] = EffectHelper.random(owner.trash.filter(canSummon));
        if (target) await Effect.summon(stack, self, target);
        break;
      }
      case '2': {
        await System.show(stack, '選略・伝染する豪気', '捨札から進化ユニットを1枚回収\nコスト-1');
        const [card] = await EffectHelper.selectCard(
          stack,
          owner,
          evolves,
          '手札に加えるカードを選択してください'
        );
        Effect.move(stack, self, card, 'hand');
        Effect.modifyCost(card, -1);
        break;
      }
    }
  },
};
