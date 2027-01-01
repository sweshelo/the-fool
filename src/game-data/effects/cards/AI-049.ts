import type { CardEffects, StackWithCard } from '../schema/types';
import { Effect, EffectHelper, System } from '..';

// AI-049 煙に巻け！
// ■選略・煙に巻け！
// あなたのユニットが戦闘した時、以下の効果から1つを選び発動する。
// ①：戦闘中のあなたのユニットをあなたの手札に戻す。あなたの紫ゲージを+1する。
// ②：［▲2］あなたの紫ゲージが2以上の場合、戦闘中の対戦相手のユニットを対戦相手の手札に戻す。あなたの紫ゲージを-2する。
export const effects: CardEffects = {
  checkBattle: (stack: StackWithCard) => {
    return !!EffectHelper.battleUnits(stack);
  },
  onBattle: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;

    const pair = EffectHelper.battleUnits(stack);
    if (!pair) return;
    const ally = '味方を手札に戻す\n紫ゲージ+1';
    const enemy = '敵ユニットを手札に戻す\n紫ゲージ-2';
    const choice = await EffectHelper.choice(stack, owner, '発動する効果を選んでください。', [
      { id: '1', description: ally },
      { id: '2', description: enemy, condition: (owner.purple ?? 0) >= 2 },
    ]);
    switch (choice) {
      case '1':
        await System.show(stack, '選略・煙に巻け！', ally);
        Effect.bounce(stack, self, pair.own);
        await Effect.modifyPurple(stack, self, owner, 1);
        break;
      case '2':
        await System.show(stack, '選略・煙に巻け！', enemy);
        Effect.bounce(stack, self, pair.opponent);
        await Effect.modifyPurple(stack, self, owner, -2);
        break;
    }
  },
};
