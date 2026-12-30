import { Color } from '@/submodule/suit/constant/color';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-3-239 コード：エニグマ
export const effects: CardEffects = {
  // ■コード：エニグマ
  // あなたのユニットがフィールドに出た時、あなたのフィールドに黄属性ユニットがいる場合、全てのユニットの行動権を消費し、【呪縛】を与える。そうした場合、あなたの全てのユニットに【不屈】を与える。
  checkDrive: stack =>
    stack.source === stack.processing.owner &&
    stack.processing.owner.field.some(unit => unit.catalog.color === Color.YELLOW),
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(
      stack,
      'コード：エニグマ',
      '全ユニットの行動権を消費し【呪縛】を与える\n味方全体に【不屈】を与える'
    );
    for (const unit of stack.core.players.flatMap(player => player.field)) {
      Effect.activate(stack, stack.processing, unit, false);
      Effect.keyword(stack, stack.processing, unit, '呪縛');
    }
    for (const unit of owner.field) Effect.keyword(stack, stack.processing, unit, '不屈');
  },
};
