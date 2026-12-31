import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-119 祝祭のマツリ
export const effects: CardEffects = {
  // ■カウンター・クロック
  // あなたがプレイヤーアタックを受けるたび、ユニットを1体選ぶ。それのレベルを+1する。
  // ■蜻蛉のマツリ太鼓
  // このユニットがクロックアップするたび、対戦相手のユニットを1体選ぶ。それの基本BPを-2000する。
  // あなたのフィールドに【昆虫】ユニットが出るたび、あなたの捨札にある【昆虫】ユニットのカードをランダムで1枚デッキに戻す。
  onPlayerAttack: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (
      stack.target !== owner ||
      !EffectHelper.isUnitSelectable(stack.core, unit => !unit.leaving && unit.lv < 3, owner)
    )
      return;

    await System.show(stack, 'カウンター・クロック', 'ユニットのレベル+1');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => !unit.leaving && unit.lv < 3,
      'レベルを上げるユニットを選択してください'
    );
    Effect.clock(stack, self, target, 1);
  },

  onClockupSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (!EffectHelper.isUnitSelectable(stack.core, 'opponents', owner)) return;

    await System.show(stack, '蜻蛉のマツリ太鼓', '相手ユニットの基本BP-2000');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      'opponents',
      '基本BPを下げるユニットを選択してください'
    );
    Effect.modifyBP(stack, self, target, -2000, { isBaseBP: true });
  },

  onDrive: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (
      stack.source !== owner ||
      !(stack.target instanceof Unit) ||
      !stack.target.catalog.species?.includes('昆虫')
    )
      return;
    const [card] = EffectHelper.random(
      owner.trash.filter(card => card.catalog.species?.includes('昆虫'))
    );
    if (!card) return;

    await System.show(stack, '蜻蛉のマツリ太鼓', '捨札から【昆虫】を1枚デッキに戻す');
    Effect.move(stack, self, card, 'deck');
  },
};
