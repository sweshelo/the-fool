import type { ServerWebSocket } from 'bun';
import type { PlayerDeck } from '@/submodule/suit/types';

export type {
  MatchingMode,
  MatchingModeDefinition,
  CardRestriction,
  DeckRestriction,
  RuleModifierConfig,
  DeckValidationError as ValidationError,
  DeckValidationResult as ValidationResult,
} from '@/submodule/suit/types';

/**
 * キュー内のプレイヤー情報
 */
export interface QueuedPlayer<Socket = ServerWebSocket> {
  id: string;
  socket: Socket;
  player: {
    name: string;
    id: string;
    deck: PlayerDeck;
  };
  queuedAt: number;
}

/**
 * マッチング結果
 */
export interface MatchResult<Socket = ServerWebSocket> {
  player1: QueuedPlayer<Socket>;
  player2: QueuedPlayer<Socket>;
}

/**
 * キュー参加結果
 */
export type JoinResult<Socket = ServerWebSocket> =
  | { success: true; matched: false; queueId: string; position: number }
  | { success: true; matched: true; matchResult: MatchResult<Socket> }
  | { success: false; error: JoinError; message?: string; invalidCards?: string[] };

/**
 * キュー参加エラー
 */
export type JoinError =
  | 'already_in_queue'
  | 'invalid_deck_size'
  | 'card_not_found'
  | 'card_restriction_violation'
  | 'deck_restriction_violation';
