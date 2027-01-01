import { Color } from '@/submodule/suit/constant/color';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-1-038 勝負どころ
export const effects: CardEffects = {
  // ■勝負どころ
  // あなたのユニットがフィールドに出た時、対戦相手よりあなたのライフが少ない場合、あなたは［あなたのユニットの数×1］ライフダメージを受ける。あなたの全ての赤属性ユニットに【スピードムーブ】を与え、全てのユニットに【防御禁止】を与える。（この効果によって受けたライフダメージでジョーカーゲージは増えない）
  checkDrive: stack =>
    stack.source === stack.processing.owner &&
    stack.processing.owner.life.current < stack.processing.owner.opponent.life.current,
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(
      stack,
      '勝負どころ',
      '[味方ユニット数×1]ライフダメージ\n味方の赤属性ユニットに【スピードムーブ】を与える\n全ユニットに【防御禁止】を与える'
    );
    Effect.modifyLife(stack, stack.processing, owner, -owner.field.length);
    for (const unit of owner.field.filter(unit => unit.catalog.color === Color.RED))
      Effect.speedMove(stack, unit);
    for (const unit of stack.core.players.flatMap(player => player.field))
      Effect.keyword(stack, stack.processing, unit, '防御禁止');
  },
};
