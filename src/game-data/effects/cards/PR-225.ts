import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-225 思い出写真館
export const effects: CardEffects = {
  // ■思い出写真館
  // <span class="font_p">［▲1］</span>あなたのユニットがフィールドに出た時、あなたの紫ゲージが1以上の場合、あなたは捨札からインターセプトカードを1枚選んで手札に加え、そのレベルを+1する。あなたの紫ゲージを-1する。
  checkDrive: stack =>
    stack.source === stack.processing.owner &&
    (stack.processing.owner.purple ?? 0) >= 1 &&
    stack.processing.owner.hand.length < stack.core.room.rule.player.max.hand &&
    stack.processing.owner.trash.some(card => card.catalog.type === 'intercept'),
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(
      stack,
      '思い出写真館',
      'インターセプトカードを捨札から1枚選んで回収\n回収したカードのレベル+1\n紫ゲージ-1'
    );
    const [target] = await EffectHelper.selectCard(
      stack,
      owner,
      owner.trash.filter(card => card.catalog.type === 'intercept'),
      '手札に加えるカードを選択してください'
    );
    Effect.move(stack, stack.processing, target, 'hand');
    Effect.clock(stack, stack.processing, target, 1);
    await Effect.modifyPurple(stack, stack.processing, owner, -1);
  },
};
