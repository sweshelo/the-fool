import type { KeywordEffect } from '@/submodule/suit/types';
import { Unit } from '@/package/core/class/card';
import { Color } from '@/submodule/suit/constant/color';
import { Effect, EffectHelper, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

function keywordsFor(color: number): KeywordEffect[] {
  switch (color) {
    case Color.RED:
      return ['秩序の盾'];
    case Color.YELLOW:
      return ['固着', '無我の境地'];
    case Color.BLUE:
      return ['沈黙'];
    case Color.GREEN:
      return ['貫通', '不屈'];
    case Color.PURPLE:
      return ['撤退禁止'];
    default:
      return [];
  }
}

// 1-4-050 びっくりクッキング
export const effects: CardEffects = {
  // ■びっくりクッキング
  // 対戦相手のユニットがフィールドに出た時、ユニットを1体選ぶ。それにフィールドに出たユニットの属性に応じた以下の効果を与え、紫属性の場合は追加で対戦相手の紫ゲージを-1する。あなたはカードを1枚引く。あなたのCPを+2する。
  // 赤属性：【秩序の盾】
  // 黄属性：【固着】【無我の境地】
  // 青属性：【沈黙】
  // 緑属性：【貫通】【不屈】
  // 紫属性：【撤退禁止】
  checkDrive: stack =>
    stack.source === stack.processing.owner.opponent &&
    stack.target instanceof Unit &&
    EffectHelper.isUnitSelectable(stack.core, 'all', stack.processing.owner),
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    if (!(stack.target instanceof Unit)) return;
    const keywords = keywordsFor(stack.target.catalog.color);
    const names = keywords.map(keyword => '【' + keyword + '】').join('') + 'を与える';
    const purple = stack.target.catalog.color === Color.PURPLE;
    await System.show(
      stack,
      'びっくりクッキング',
      `${names}${purple ? '\n相手の紫ゲージ-1' : ''}\nカードを1枚引く\nCP+2`
    );
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => !unit.leaving,
      '効果を与えるユニットを選択してください'
    );
    for (const keyword of keywords) Effect.keyword(stack, stack.processing, target, keyword);
    if (purple) await Effect.modifyPurple(stack, stack.processing, owner.opponent, -1);
    EffectTemplate.draw(owner, stack.core);
    Effect.modifyCP(stack, stack.processing, owner, 2);
  },
};
