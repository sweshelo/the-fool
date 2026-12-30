import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-221 ブラッディ・レイン
export const effects: CardEffects = {
  // ■ブラッディ・レイン
  // あなたのユニットがフィールドに出た時、このカードのレベルによって以下の効果が発動する。
  // 【レベル1】対戦相手の全てのレベル1以下のユニットに3000ダメージを与える。
  // 【レベル2】対戦相手の全てのレベル2以下のユニットに5000ダメージを与える。
  // 【レベル3】対戦相手の全てのレベル3以下のユニットに7000ダメージを与える。
  checkDrive: stack =>
    stack.source === stack.processing.owner &&
    stack.processing.owner.opponent.field.some(unit => unit.lv <= stack.processing.lv),
  onDrive: async (stack: StackWithCard) => {
    const targets = stack.processing.owner.opponent.field.filter(
      unit => unit.lv <= stack.processing.lv
    );
    switch (stack.processing.lv) {
      case 1:
        await System.show(stack, 'ブラッディ・レイン', '敵全体のレベル1以下に3000ダメージ');
        targets.forEach(unit => Effect.damage(stack, stack.processing, unit, 3000));
        break;
      case 2:
        await System.show(stack, 'ブラッディ・レイン', '敵全体のレベル2以下に5000ダメージ');
        targets.forEach(unit => Effect.damage(stack, stack.processing, unit, 5000));
        break;
      case 3:
        await System.show(stack, 'ブラッディ・レイン', '敵全体のレベル3以下に7000ダメージ');
        targets.forEach(unit => Effect.damage(stack, stack.processing, unit, 7000));
        break;
    }
  },
};
