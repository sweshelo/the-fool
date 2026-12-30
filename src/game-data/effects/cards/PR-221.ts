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
    const owner = stack.processing.owner;
    const lv = stack.processing.lv;
    const damage = 1000 + lv * 2000;
    await System.show(
      stack,
      'ブラッディ・レイン',
      `敵のレベル${lv}以下のユニットに${damage}ダメージ`
    );
    for (const unit of owner.opponent.field.filter(unit => unit.lv <= lv))
      Effect.damage(stack, stack.processing, unit, damage);
  },
};
