import type { CardEffects, StackWithCard } from '../schema/types';
import { Effect, EffectHelper, System } from '..';
import { battlePair } from '../engine/festival';

// AI-049 煙に巻け！
// ■選略・煙に巻け！
// あなたのユニットが戦闘した時、以下の効果から1つを選び発動する。
// ①：戦闘中のあなたのユニットをあなたの手札に戻す。あなたの紫ゲージを+1する。
// ②：［▲2］あなたの紫ゲージが2以上の場合、戦闘中の対戦相手のユニットを対戦相手の手札に戻す。あなたの紫ゲージを-2する。
export const effects: CardEffects = {
  checkBattle: (stack: StackWithCard) => {
    return !!battlePair(stack);
  },
  onBattle: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    const pair = battlePair(stack);
    if (!pair) return;
    const { ally, enemy } = pair;
    await System.show(stack, '選略・煙に巻け！', '戦闘中のユニットを手札に戻す');
    const choice = await EffectHelper.choice(stack, owner, '煙に巻け！', [
      { id: 'ally', description: '味方を戻し紫ゲージ+1' },
      { id: 'enemy', description: '相手を戻し紫ゲージ-2', condition: (owner.purple ?? 0) >= 2 },
    ]);
    if (choice === 'ally') {
      Effect.bounce(stack, self, ally);
      await Effect.modifyPurple(stack, self, owner, 1);
    } else if (choice === 'enemy') {
      Effect.bounce(stack, self, enemy);
      await Effect.modifyPurple(stack, self, owner, -2);
    }
  },
};
