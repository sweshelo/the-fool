import { Unit } from '@/package/core/class/card';
import { Color } from '@/submodule/suit/constant/color';
import { Effect, EffectHelper, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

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
    const pickTarget = () =>
      EffectHelper.pickUnit(stack, owner, 'all', '効果を与えるユニットを選択してください');

    switch (stack.target.catalog.color) {
      case Color.RED: {
        await System.show(
          stack,
          'びっくりクッキング',
          '【秩序の盾】を与える\nカードを1枚引く\nCP+2'
        );
        const [target] = await pickTarget();
        Effect.keyword(stack, stack.processing, target, '秩序の盾');
        break;
      }
      case Color.YELLOW: {
        await System.show(
          stack,
          'びっくりクッキング',
          '【固着】【無我の境地】を与える\nカードを1枚引く\nCP+2'
        );
        const [target] = await pickTarget();
        Effect.keyword(stack, stack.processing, target, '固着');
        Effect.keyword(stack, stack.processing, target, '無我の境地');
        break;
      }
      case Color.BLUE: {
        await System.show(stack, 'びっくりクッキング', '【沈黙】を与える\nカードを1枚引く\nCP+2');
        const [target] = await pickTarget();
        Effect.keyword(stack, stack.processing, target, '沈黙');
        break;
      }
      case Color.GREEN: {
        await System.show(
          stack,
          'びっくりクッキング',
          '【貫通】【不屈】を与える\nカードを1枚引く\nCP+2'
        );
        const [target] = await pickTarget();
        Effect.keyword(stack, stack.processing, target, '貫通');
        Effect.keyword(stack, stack.processing, target, '不屈');
        break;
      }
      case Color.PURPLE: {
        await System.show(
          stack,
          'びっくりクッキング',
          '【撤退禁止】を与える\n相手の紫ゲージ-1\nカードを1枚引く\nCP+2'
        );
        const [target] = await pickTarget();
        Effect.keyword(stack, stack.processing, target, '撤退禁止');
        await Effect.modifyPurple(stack, stack.processing, owner.opponent, -1);
        break;
      }
    }

    EffectTemplate.draw(owner, stack.core);
    Effect.modifyCP(stack, stack.processing, owner, 2);
  },
};
