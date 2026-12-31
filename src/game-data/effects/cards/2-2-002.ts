import { type Card, type Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

const canSummon = (card: Card): card is Unit =>
  EffectHelper.isUnit(card, true) &&
  card.catalog.cost <= 3 &&
  card.catalog.species?.includes('巨人') === true;

// 2-2-002 ビッグフット
export const effects: CardEffects = {
  // ■選略・オデ、イタダキ、メザス
  // このユニットがアタックした時、以下の効果から1つを選び発動する。
  // ①：対戦相手のユニットを1体選ぶ。それにあなたのフィールドにいる【巨人】1体につき2000ダメージを与える。
  // ②：このユニットのレベルを+1する。
  // このユニットがオーバークロックした時、あなたのフィールドにユニットが4体以下の場合、あなたの捨札にある進化ユニット以外のコスト3以下の【巨人】ユニットをランダムで1体【特殊召喚】する。
  onAttackSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const damage = owner.field.filter(unit => unit.catalog.species?.includes('巨人')).length * 2000;

    const choice = await EffectHelper.choice(stack, owner, '選略・オデ、イタダキ、メザス', [
      {
        id: '1',
        description: '相手ユニットに【巨人】×2000ダメージ',
        condition: EffectHelper.isUnitSelectable(stack.core, 'opponents', owner),
      },
      { id: '2', description: 'レベル+1', condition: self.lv < 3 },
    ]);
    switch (choice) {
      case '1': {
        await System.show(stack, '選略・オデ、イタダキ、メザス', `相手ユニットに${damage}ダメージ`);
        const [target] = await EffectHelper.pickUnit(
          stack,
          owner,
          'opponents',
          'ダメージを与えるユニットを選択してください'
        );
        Effect.damage(stack, self, target, damage);
        break;
      }
      case '2': {
        await System.show(stack, '選略・オデ、イタダキ、メザス', 'レベル+1');
        Effect.clock(stack, self, self, 1);
        break;
      }
    }
  },

  onOverclockSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (owner.field.length >= stack.core.room.rule.player.max.field) return;
    const [target] = EffectHelper.random(owner.trash.filter(canSummon));
    if (!target) return;

    await System.show(
      stack,
      '選略・オデ、イタダキ、メザス',
      '捨札からコスト3以下の【巨人】を特殊召喚'
    );
    await Effect.summon(stack, self, target);
  },
};
