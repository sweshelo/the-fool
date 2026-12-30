import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-3-132 妖剣士ギンコ
export const effects: CardEffects = {
  // ■妖斬剣
  // <span class="font_p">［▲1］</span>このユニットがフィールドに出た時、あなたの紫ゲージが1以上の場合、対戦相手のトリガーゾーンにあるカードをランダムで［あなたの紫ゲージ×1］枚手札に戻す。あなたの紫ゲージを-1する。
  // ■魂魄継承
  // <span class="font_p">［▲1］</span>あなたのユニットが破壊された時、あなたの全てのユニットの基本BPを+［あなたの紫ゲージ×100］する。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const purple = owner.purple ?? 0;
    if (!purple || !owner.opponent.trigger.length) return;
    await System.show(
      stack,
      '妖斬剣',
      '相手のトリガーゾーンからランダムで[紫ゲージ×1]枚手札に戻す\n紫ゲージ-1'
    );
    for (const card of EffectHelper.random(owner.opponent.trigger, purple))
      Effect.bounce(stack, self, card, 'hand');
    await Effect.modifyPurple(stack, self, owner, -1);
  },

  onBreak: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const purple = owner.purple ?? 0;
    if (
      !purple ||
      !(stack.target instanceof Unit) ||
      stack.target.owner !== owner ||
      EffectHelper.presence(stack, stack.target) !== 'leaving'
    )
      return;
    await System.show(stack, '魂魄継承', '味方全体の基本BP+[紫ゲージ×100]');
    for (const unit of owner.field)
      Effect.modifyBP(stack, self, unit, purple * 100, { isBaseBP: true });
  },
};
