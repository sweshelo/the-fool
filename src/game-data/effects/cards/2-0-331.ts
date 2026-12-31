import { type Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-331 ミアキス
export const effects: CardEffects = {
  // ■選略・ラブリーグルーミング
  // このユニットがフィールドに出た時、以下の効果から1つを選び発動する。
  // ①：あなたの行動権のあるユニットからランダムで1体の行動権を消費する。あなたの紫ゲージを+2する。
  // ②：<span class="font_p">［▲3］</span>あなたの紫ゲージが3以上の場合、全てのコスト2以下のユニットを破壊する。あなたの紫ゲージを-3する。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const active = owner.field.filter(unit => unit.active && !unit.leaving);
    const targets = stack.core.players
      .flatMap(player => player.field)
      .filter(unit => !unit.leaving && unit.catalog.cost <= 2);

    const choice = await EffectHelper.choice(stack, owner, '選略・ラブリーグルーミング', [
      {
        id: '1',
        description: '自ユニットの行動権を消費\n紫ゲージ+2',
        condition: active.length > 0,
      },
      {
        id: '2',
        description: 'コスト2以下の全ユニットを破壊\n紫ゲージ-3',
        condition: (owner.purple ?? 0) >= 3 && targets.length > 0,
      },
    ]);
    switch (choice) {
      case '1': {
        await System.show(
          stack,
          '選略・ラブリーグルーミング',
          '自ユニットの行動権を消費\n紫ゲージ+2'
        );
        const [target] = EffectHelper.random(active);
        if (target) Effect.activate(stack, self, target, false);
        await Effect.modifyPurple(stack, self, owner, 2);
        break;
      }
      case '2': {
        await System.show(
          stack,
          '選略・ラブリーグルーミング',
          'コスト2以下の全ユニットを破壊\n紫ゲージ-3'
        );
        for (const target of targets) Effect.break(stack, self, target);
        await Effect.modifyPurple(stack, self, owner, -3);
        break;
      }
    }
  },
};
