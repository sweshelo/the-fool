import type { CardEffects, StackWithCard } from '../schema/types';
import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';

// AI-037 星狩の賢者ケイローン
// 【神託】
// ■一番弟子
// このユニットがフィールドに出た時、あなたのフィールドにユニットが4体以下の場合、あなたのデッキから進化ユニット以外のコスト2以下のユニットをランダムで1体【特殊召喚】する。それの基本BPを+1000し、【スピードムーブ】を与える。
// ■奇跡・師を超える日
// あなたのターン中、このユニット以外のあなたのユニットが戦闘に勝利した時、このユニットに【神託】がある場合、戦闘に勝利したユニットの行動権を回復し、ターン終了時までそれに【貫通】を与える。このユニットの【神託】を取り除く。
export const effects: CardEffects = {
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;

    const cards = owner.deck.filter(
      (card): card is Unit => EffectHelper.isUnit(card, true) && card.catalog.cost <= 2
    );
    await EffectHelper.combine(stack, [
      {
        title: '神託',
        description: '奇跡を発動すると【神託】は取り除かれる',
        effect: () => Effect.keyword(stack, self, self, '神託'),
      },
      {
        title: '一番弟子',
        description: 'デッキから【特殊召喚】\n基本BP+1000\n【スピードムーブ】を付与',
        condition: owner.field.length <= 4 && cards.length > 0,
        effect: async () => {
          const [unit] = EffectHelper.random(cards);
          if (!unit || !(await Effect.summon(stack, self, unit))) return;
          Effect.modifyBP(stack, self, unit, 1000, { isBaseBP: true });
          Effect.speedMove(stack, unit);
        },
      },
    ]);
  },
  onWin: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const target = stack.target;
    if (!(target instanceof Unit)) return;
    if (
      stack.core.getTurnPlayer() !== owner ||
      target === self ||
      target.owner !== owner ||
      !self.hasKeyword('神託') ||
      EffectHelper.presence(stack, target) !== 'present'
    )
      return;
    await System.show(
      stack,
      '奇跡・師を超える日',
      '行動権を回復\n【貫通】を付与\n自身の【神託】を除去'
    );
    Effect.activate(stack, self, target, true);
    Effect.keyword(stack, self, target, '貫通', { event: 'turnEnd', count: 1 });
    Effect.removeKeyword(stack, self, '神託');
  },
};
