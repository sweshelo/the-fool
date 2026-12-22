import { createMessage, type Message } from '@/submodule/suit/types/message/message';
import type {
  PlayerReconnectedPayload,
  VisualEffectPayloadBody,
} from '@/submodule/suit/types/message/payload/client';
import { Player } from '../../core/class/Player';
import { Core } from '../../core';
import type { ServerWebSocket } from 'bun';
import type { Rule } from '@/submodule/suit/types';
import type { PlayerEntryPayload } from '@/submodule/suit/types/message/payload/room';
import { config } from '@/config';
import { MessageHelper } from '@/package/core/helpers/message';
import { Intercept } from '@/package/core/class/card';
import { GameLogger } from '@/package/logging';
import type { MatchingMode } from '@/package/server/matching/types';
import { PlayCreditService } from '@/package/server/credits';
import { nanoid } from 'nanoid';

export class Room {
  id = nanoid(6);
  name: string;
  core: Core;
  players: Map<string, Player> = new Map<string, Player>();
  clients: Map<string, ServerWebSocket> = new Map<string, ServerWebSocket>();
  rule: Rule = { ...config.game }; // デフォルトのルールをコピー
  cache: string | undefined;
  logger: GameLogger;
  matchingMode?: MatchingMode;
  /** マッチング成立時に確定したプレイヤー情報（デッキ検証済み）。設定時はこのプレイヤーのみ参加できる */
  reservedPlayers?: Map<string, PlayerEntryPayload['player']>;
  private creditService = new PlayCreditService();
  private creditsConsumed = false;
  private frozen = false;

  constructor(name: string, rule?: Rule) {
    this.core = new Core(this);
    this.name = name;
    this.cache = undefined;
    this.logger = new GameLogger();
    if (rule) this.rule = rule;
  }

  // メッセージを処理
  handleMessage(socket: ServerWebSocket, message: Message) {
    console.log('handling message on Room: %s', message.action.type);
    switch (message.action.type) {
      case 'join':
        this.join(socket, message);
    }
  }

  // プレイヤー参加処理
  join(socket: ServerWebSocket, message: Message) {
    if (message.payload.type === 'PlayerEntry') {
      // 再接続チェック
      const exists = this.players.get(message.payload.player.id);

      if (exists) {
        // clients再登録
        this.clients.delete(exists.id);
        this.clients.set(exists.id, socket);

        // 再接続通知を他のプレイヤーに送信
        const reconnectPayload: PlayerReconnectedPayload = {
          type: 'PlayerReconnected',
          reconnectedPlayerId: exists.id,
          timestamp: Date.now(),
        };

        this.broadcastToAllExcept(
          {
            action: { handler: 'client', type: 'reconnected' },
            payload: reconnectPayload,
          },
          exists.id
        );
      } else if (this.core.players.length < 2) {
        // マッチングルームでは、マッチングしたプレイヤー以外の参加を拒否し、検証済みのデッキを使用する
        const entry = this.reservedPlayers
          ? this.reservedPlayers.get(message.payload.player.id)
          : message.payload.player;
        if (!entry) return false;

        const player = new Player(entry, this.core);

        // socket 登録
        this.clients.set(player.id, socket);
        this.core.entry(player);
        this.players.set(player.id, player);

        // 2人揃ったらマッチ開始ログを記録
        if (this.core.players.length === 2) {
          this.logger.logMatchStart(this.core).catch(console.error);

          // マッチング対戦のみクレジット消費
          if (
            this.matchingMode &&
            !this.creditsConsumed &&
            !(this.matchingMode === 'limited' && process.env.LIMITED_FREE_PLAY === 'true')
          ) {
            this.creditsConsumed = true;
            this.consumeCreditsForPlayers().catch(console.error);
          }
        }
      }
      this.sync(true);
      if (exists) this.resumeEffects(exists.id);
      return true;
    } else {
      return false;
    }
  }

  // ゲーム開始
  start() {
    // oxlint-disable-next-line no-floating-promises
    this.core.start();
  }

  /** 切断中に送った選択肢も、解決待ちのものだけ同じ promptId で本人に再送する。 */
  resumeEffects(playerId: string) {
    this.broadcastToPlayer(
      playerId,
      this.frozen ? MessageHelper.freeze() : MessageHelper.defrost()
    );
    for (const { request } of this.core.effectResponses.values()) {
      if (!request) continue;
      if (request.payload.type === 'Choices' && request.payload.player !== playerId) continue;
      this.broadcastToPlayer(playerId, request);
    }
  }

  /**
   * 特定のプレイヤーにメッセージを送信する
   * @param playerId 送信先プレイヤーID
   * @param payload 送信するペイロード
   */
  broadcastToPlayer(playerId: string, message: Message) {
    const client = this.clients.get(playerId);
    if (client) {
      client.send(JSON.stringify(message));
    } else {
      console.warn(`Failed to broadcast to player ${playerId}: Player not found`);
    }
  }

  /**
   * 全プレイヤーにメッセージを送信する
   * @param payload 送信するペイロード
   */
  broadcastToAll(message: Message) {
    if (message.payload.type === 'Operation') this.frozen = message.payload.action === 'freeze';
    this.clients.forEach(client => {
      client.send(JSON.stringify(message));
    });
  }

  /**
   * 特定のプレイヤーを除く全員にメッセージを送信する
   * @param message 送信するメッセージ
   * @param excludePlayerId 除外するプレイヤーID
   */
  broadcastToAllExcept(message: Message, excludePlayerId: string) {
    this.clients.forEach((client, playerId) => {
      if (playerId !== excludePlayerId && client.readyState === 1) {
        // 1 = WebSocket.OPEN
        client.send(JSON.stringify(message));
      }
    });
  }

  // SEイベントを送信
  soundEffect(soundId: string, playerId?: string) {
    const message = createMessage({
      action: {
        type: 'effect',
        handler: 'client',
      },
      payload: {
        type: 'SoundEffect',
        soundId: soundId,
      },
    });

    if (playerId) {
      this.broadcastToPlayer(playerId, message);
    } else {
      this.broadcastToAll(message);
    }
  }

  // VisualEffectを送信
  visualEffect(body: VisualEffectPayloadBody) {
    const message = createMessage({
      action: {
        type: 'effect',
        handler: 'client',
      },
      payload: {
        type: 'VisualEffect',
        body,
      },
    });
    this.broadcastToAll(message);
  }

  // 現在のステータスを全て送信
  sync = (force: boolean = false) => {
    // Colorマッピング
    const colorMap: { [key: number]: 'red' | 'yellow' | 'blue' | 'green' | 'purple' | 'none' } = {
      1: 'red',
      2: 'yellow',
      3: 'blue',
      4: 'green',
      5: 'purple',
      6: 'none',
    };

    // sync メソッド内またはクラスメソッドとして追加
    const serializeJokerState = (player: Player) => ({
      card: player.joker.card.map(joker => ({
        id: joker.id,
        catalogId: joker.catalogId,
        chara: joker.chara,
        cost: joker.cost,
        isAvailable: joker.isAvailable,
        lv: joker.lv,
      })),
      gauge: player.joker.gauge,
    });

    // 起動の合法手判定の結果は公開情報として、全プレイヤーの Sync に載せる。
    const fields = new Map(
      this.core.players.map(player => [
        player,
        player.field.map(unit =>
          unit.hasBootAbility ? { ...unit.toJSON(), canBoot: unit.canBoot } : unit
        ),
      ])
    );

    // すべてのプレイヤーの状態をまとめてハッシュ化し、キャッシュと比較
    const playersState: { [key: string]: Player | object } = {};
    this.core.players.forEach(player => {
      playersState[player.id] = {
        ...player,
        field: fields.get(player),
        joker: serializeJokerState(player),
        deck: player.deck.map(card => ({ id: card.id })),
        hand: player.hand.map(card => ({ id: card.id })),
        trigger: player.trigger.map(card => ({
          id: card.id,
          color: colorMap[card.catalog.color] ?? 'none',
        })),
      };
    });
    const syncState = JSON.stringify({
      rule: this.rule,
      game: {
        round: this.core.round,
        turn: this.core.turn,
        turnPlayer:
          this.core.players.length >= 2 && this.core.turn > 0
            ? this.core.getTurnPlayer().id
            : undefined,
        firstPlayer:
          this.core.players.length >= 2
            ? this.core.players[this.core.firstPlayerIndex]?.id
            : undefined,
      },
      players: playersState,
    });

    // 簡易ハッシュ関数
    function simpleHash(str: string): string {
      let hash = 0,
        i,
        chr;
      if (str.length === 0) return hash.toString();
      for (i = 0; i < str.length; i++) {
        chr = str.charCodeAt(i);
        hash = (hash << 5) - hash + chr;
        hash |= 0; // Convert to 32bit integer
      }
      return hash.toString();
    }

    const currentHash = simpleHash(syncState);

    if (this.cache === currentHash && !force) {
      // 状態が変わっていなければ通信をスキップ
      return;
    }

    // 状態が変わった場合のみ通信
    this.clients.forEach((client, playerId) => {
      const players = this.core.players.reduce(
        (acc: { [key: string]: Player | object }, player) => {
          if (player.id === playerId) {
            // 自分: デッキはIDのみ
            acc[player.id] = {
              ...player,
              deck:
                this.rule.debug?.enable && this.rule.debug.reveal.self.deck
                  ? player.deck
                  : player.deck.map(card => ({ id: card.id })),
            };
          } else {
            // 相手: デッキ・手札はIDのみ、トリガーはID+color
            acc[player.id] = {
              ...player,
              deck:
                this.rule.debug?.enable && this.rule.debug.reveal.opponent.deck
                  ? player.deck
                  : player.deck.map(card => ({ id: card.id })),
              hand:
                this.rule.debug?.enable && this.rule.debug.reveal.opponent.hand
                  ? player.hand
                  : player.hand.map(card => ({ id: card.id })),
              trigger:
                this.rule.debug?.enable && this.rule.debug.reveal.opponent.trigger
                  ? player.trigger
                  : // Interceptが revealed (= 複数回使用可能で、既に使用済み) であれば公開する
                    player.trigger.map(card =>
                      card instanceof Intercept && card.revealed
                        ? card
                        : {
                            id: card.id,
                            color: colorMap[card.catalog.color] ?? 'none',
                          }
                    ),
            };
          }

          // field : 起動の合法手判定の結果を付与して渡す
          // joker : isAvailable を取得して渡す
          acc[player.id] = {
            ...acc[player.id],
            field: fields.get(player),
            joker: serializeJokerState(player),
          };

          return acc;
        },
        {}
      );

      const data = JSON.stringify({
        action: {
          type: 'sync',
          handler: 'client',
        },
        payload: {
          type: 'Sync',
          selfId: playerId,
          role: 'player' as const,
          body: {
            rule: this.rule,
            game: {
              round: this.core.round,
              turn: this.core.turn,
              turnPlayer:
                this.core.players.length >= 2 && this.core.turn > 0
                  ? this.core.getTurnPlayer().id
                  : undefined,
              firstPlayer:
                this.core.players.length >= 2
                  ? this.core.players[this.core.firstPlayerIndex]?.id
                  : undefined,
            },
            players,
          },
        },
      });
      client.send(data);
    });

    // 通信した場合はキャッシュを更新
    this.cache = currentHash;
  };

  private async consumeCreditsForPlayers(): Promise<void> {
    for (const player of this.core.players) {
      await this.creditService.consumeCredit(player.id, this.id);
    }
  }

  /**
   * リソースを解放する
   * 全プレイヤー切断時に呼び出される
   */
  async dispose(): Promise<void> {
    // GameLogger のリソースを解放
    await this.logger.dispose();

    // Core のリソースを解放
    this.core.dispose();

    // マップをクリア
    this.players.clear();
    this.clients.clear();

    // キャッシュをクリア
    this.cache = undefined;
  }
}
