import { Unit } from '@/package/core/class/card';
import { EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

async function drawDragons(stack: StackWithCard, count: number) {
  await System.show(stack, '竜の胎動', `【ドラゴン】ユニットを${count}枚引く`);
  EffectTemplate.randomReinforcements(stack, 'ドラゴン', count);
}

// 1-1-089 竜の胎動
export const effects: CardEffects = {
  // ■竜の胎動
  // あなたのユニットがフィールドに出た時、【ドラゴン】ユニットのカードを1枚ランダムで手札に加える。
  checkDrive: stack =>
    stack.target instanceof Unit && stack.target.owner === stack.processing.owner,
  onDrive: (stack: StackWithCard) => drawDragons(stack, 1),
  // あなたの【ドラゴン】ユニットが戦闘に勝利した時、【ドラゴン】ユニットのカードを2枚ランダムで手札に加える。
  checkWin: stack =>
    stack.target instanceof Unit &&
    stack.target.owner === stack.processing.owner &&
    stack.target.catalog.species?.includes('ドラゴン'),
  onWin: (stack: StackWithCard) => drawDragons(stack, 2),
};
