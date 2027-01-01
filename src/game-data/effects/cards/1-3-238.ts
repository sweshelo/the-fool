import { Unit } from '@/package/core/class/card';
import { Effect, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-238 策略の装填
export const effects: CardEffects = {
  // ■策略の装填
  // 対戦相手のユニットがフィールドに出た時、このカードのレベルによって以下の効果が発動する。
  // 【レベル1】あなたはそれと同じ種族のユニットカードを2枚まで引く。
  // 【レベル2～3】あなたはそれと同じ種族のユニットカードを1枚引く。あなたはカードを1枚引く。
  checkDrive: stack => stack.source.id === stack.processing.owner.opponent.id,
  onDrive: async (stack: StackWithCard) => {
    const { processing, target } = stack;
    if (!(target instanceof Unit)) return;

    const species = target.catalog.species ?? [];
    const drawSameSpecies = (count: number) => {
      const matches = processing.owner.deck.filter(
        card => card instanceof Unit && card.catalog.species?.some(kind => species.includes(kind))
      );
      for (const card of matches.slice(0, count)) Effect.move(stack, processing, card, 'hand');
    };

    switch (processing.lv) {
      case 1:
        await System.show(stack, '策略の装填', '同種族のユニットを2枚まで引く');
        drawSameSpecies(2);
        break;
      case 2:
      case 3:
        await System.show(stack, '策略の装填', '同種族のユニットを1枚引く\nカードを1枚引く');
        drawSameSpecies(1);
        EffectTemplate.draw(processing.owner, stack.core);
        break;
    }
  },
};
