import { Color } from '@/submodule/suit/constant/color';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-1-096 白き調和
export const effects: CardEffects = {
  // ■白き調和
  // あなたがプレイヤーアタックを受けた時、黄属性以外の全てのユニットを消滅させる。
  checkPlayerAttack: stack =>
    stack.target === stack.processing.owner &&
    stack.core.players.some(player =>
      player.field.some(unit => unit.catalog.color !== Color.YELLOW)
    ),
  onPlayerAttack: async (stack: StackWithCard) => {
    const self = stack.processing;
    await System.show(stack, '白き調和', '黄属性以外の全てのユニットを消滅');
    stack.core.players
      .flatMap(player => player.field)
      .filter(unit => unit.catalog.color !== Color.YELLOW)
      .forEach(unit => Effect.delete(stack, self, unit));
  },
};
