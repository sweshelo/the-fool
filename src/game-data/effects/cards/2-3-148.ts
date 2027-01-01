import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-3-148 白き月
export const effects: CardEffects = {
  // ■白き月
  // あなたのユニットがフィールドに出た時、このカードのレベルによって以下の効果が発動する。
  // 【レベル1】全てのコスト1以下のユニットをお互いの手札に戻す。
  // 【レベル2】全てのコスト2以下のユニットをお互いの手札に戻す。
  // 【レベル3】全てのコスト3以下のユニットをお互いの手札に戻す。
  checkDrive: stack =>
    stack.source === stack.processing.owner &&
    stack.core.players
      .flatMap(player => player.field)
      .some(unit => unit.catalog.cost <= stack.processing.lv),
  onDrive: async (stack: StackWithCard) => {
    await System.show(stack, '白き月', `コスト${stack.processing.lv}以下の全ユニットを手札に戻す`);
    for (const unit of stack.core.players
      .flatMap(player => player.field)
      .filter(unit => unit.catalog.cost <= stack.processing.lv))
      Effect.bounce(stack, stack.processing, unit, 'hand');
  },
};
