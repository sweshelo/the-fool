import type { ServerWebSocket } from 'bun';
import { DeckValidator } from './deck-validator';
import type {
  JoinResult,
  MatchingMode,
  MatchingModeDefinition,
  MatchResult,
  QueuedPlayer,
} from './types';

/** キューから外されたプレイヤーと理由 */
export interface EvictedPlayer<Socket = ServerWebSocket> {
  player: QueuedPlayer<Socket>;
  mode: MatchingMode;
  reason: 'mode_unavailable' | 'deck_invalid';
  message: string;
}

/**
 * マッチングマネージャー
 * モード別のキュー管理とマッチング処理を行う
 * キューはモードごとに必要になった時点で作る（モードは DB で追加・削除される）
 */
export class MatchingManager<Socket = ServerWebSocket> {
  /** モード別のキュー（Map<queueId, QueuedPlayer>） */
  private queues: Map<MatchingMode, Map<string, QueuedPlayer<Socket>>> = new Map();

  /** ユーザーID -> 参加中のモード */
  private userToQueue: Map<string, MatchingMode> = new Map();

  /** デッキバリデーター */
  private validator = new DeckValidator();

  /** キューID生成用カウンター */
  private queueIdCounter = 0;

  /**
   * キューに参加する
   */
  join(mode: MatchingModeDefinition, player: QueuedPlayer<Socket>): JoinResult<Socket> {
    // 1. 重複チェック
    if (this.userToQueue.has(player.id)) {
      return { success: false, error: 'already_in_queue' };
    }

    // 2. デッキバリデーション
    const validationResult = this.validator.validate(mode, player.player.deck);
    if (!validationResult.valid) {
      const firstError = validationResult.errors[0];
      switch (firstError?.type) {
        case 'deck_size':
          return { success: false, error: 'invalid_deck_size', message: firstError.message };
        case 'card_not_found':
          return {
            success: false,
            error: 'card_not_found',
            message: firstError.message,
            invalidCards: firstError.cardIds,
          };
        case 'card_restriction':
          return {
            success: false,
            error: 'card_restriction_violation',
            message: firstError.message,
            invalidCards: firstError.cardIds,
          };
        case 'deck_restriction':
          return {
            success: false,
            error: 'deck_restriction_violation',
            message: firstError.message,
          };
        default:
          return { success: false, error: 'deck_restriction_violation' };
      }
    }

    // 3. キューに追加
    const queueId = this.generateQueueId();
    let queue = this.queues.get(mode.id);
    if (!queue) {
      queue = new Map();
      this.queues.set(mode.id, queue);
    }

    queue.set(queueId, player);
    this.userToQueue.set(player.id, mode.id);

    // 4. マッチング試行
    const matchResult = this.tryMatch(mode.id);
    if (matchResult) {
      return { success: true, matched: true, matchResult };
    }

    // マッチングしなかった場合はキュー参加のみ
    return {
      success: true,
      matched: false,
      queueId,
      position: queue.size,
    };
  }

  /**
   * キューから離脱する
   */
  leave(userId: string): boolean {
    const mode = this.userToQueue.get(userId);
    if (!mode) {
      return false;
    }

    const queue = this.queues.get(mode);
    if (!queue) {
      return false;
    }

    // キューからプレイヤーを探して削除
    for (const [queueId, player] of queue.entries()) {
      if (player.id === userId) {
        queue.delete(queueId);
        this.userToQueue.delete(userId);
        if (queue.size === 0) this.queues.delete(mode);
        return true;
      }
    }

    return false;
  }

  /**
   * モード定義の変更に合わせてキューを整理する
   * - 受け付けなくなったモード（削除・無効化）で待っているプレイヤーを外す
   * - 制限が変わり、デッキが条件を満たさなくなったプレイヤーを外す
   * @returns 外したプレイヤー
   */
  syncModes(availableModes: MatchingModeDefinition[]): EvictedPlayer<Socket>[] {
    const evicted: EvictedPlayer<Socket>[] = [];
    const modeById = new Map(availableModes.map(mode => [mode.id, mode]));

    for (const [modeId, queue] of this.queues) {
      const mode = modeById.get(modeId);
      for (const [queueId, player] of queue) {
        if (!mode) {
          evicted.push({
            player,
            mode: modeId,
            reason: 'mode_unavailable',
            message: '選択したモードの受付が終了したため、マッチングを中止しました',
          });
        } else {
          const result = this.validator.validate(mode, player.player.deck);
          if (result.valid) continue;
          evicted.push({
            player,
            mode: modeId,
            reason: 'deck_invalid',
            message: `モードの条件が変更され、デッキが条件を満たさなくなりました: ${result.errors[0]?.message ?? ''}`,
          });
        }
        queue.delete(queueId);
        this.userToQueue.delete(player.id);
      }
      if (queue.size === 0) this.queues.delete(modeId);
    }

    return evicted;
  }

  /**
   * マッチング試行 - 2人揃ったらマッチ
   */
  private tryMatch(mode: MatchingMode): MatchResult<Socket> | null {
    const queue = this.queues.get(mode);
    if (!queue || queue.size < 2) {
      return null;
    }

    // キューから最初の2人を取り出す（FIFO）
    const entries = Array.from(queue.entries());
    const entry1 = entries[0];
    const entry2 = entries[1];
    if (!entry1 || !entry2) {
      return null;
    }
    const [queueId1, player1] = entry1;
    const [queueId2, player2] = entry2;

    // キューから削除
    queue.delete(queueId1);
    queue.delete(queueId2);
    this.userToQueue.delete(player1.id);
    this.userToQueue.delete(player2.id);
    if (queue.size === 0) this.queues.delete(mode);

    return { player1, player2 };
  }

  /**
   * 特定モードのキューサイズを取得する
   */
  getQueueSize(mode: MatchingMode): number {
    return this.queues.get(mode)?.size ?? 0;
  }

  /**
   * ユーザーがキューに参加しているか確認する
   */
  isInQueue(userId: string): boolean {
    return this.userToQueue.has(userId);
  }

  /**
   * ユーザーが参加しているモードを取得する
   */
  getUserMode(userId: string): MatchingMode | undefined {
    return this.userToQueue.get(userId);
  }

  /**
   * 全モードのキュー詳細（プレイヤー名・待機開始時刻）を取得する
   */
  getQueueDetails(): Record<MatchingMode, { name: string; queuedAt: number }[]> {
    const result: Record<MatchingMode, { name: string; queuedAt: number }[]> = {};
    for (const [mode, queue] of this.queues) {
      result[mode] = Array.from(queue.values()).map(p => ({
        name: p.player.name,
        queuedAt: p.queuedAt,
      }));
    }
    return result;
  }

  /**
   * 指定したモードのキューサイズを取得する（待機者がいないモードは 0）
   */
  getQueueSizes(modes: MatchingMode[]): Record<MatchingMode, number> {
    const result: Record<MatchingMode, number> = {};
    for (const mode of modes) {
      result[mode] = this.getQueueSize(mode);
    }
    return result;
  }

  /**
   * キューIDを生成する
   */
  private generateQueueId(): string {
    return `queue-${Date.now()}-${++this.queueIdCounter}`;
  }
}
