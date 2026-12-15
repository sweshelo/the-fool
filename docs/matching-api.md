# マッチング API リファレンス

このドキュメントでは、マッチングシステムのクライアント実装に必要な情報を説明します。

## 概要

マッチングシステムは、同じモードでマッチングを希望するプレイヤー同士を自動的にマッチングし、対戦ルームを作成します。

### マッチングモード

マッチングモードは Supabase の `matching_modes` テーブルで管理し、the-magician の管理画面（`/admin/modes`）から追加・編集・削除します。
the-fool は削除されていないモードを起動時と30秒ごとに読み込みます（`src/package/server/matching/mode-repository.ts`）。
Supabase が未設定の環境では `default-modes.ts` の既定モード（freedom / standard / legacy）を使います。

モード ID は作成時に決めて以後変更しない文字列（英小文字で始まる英小文字・数字・`-`・`_`、32文字以内）です。
画面に表示する名前は `display_name` で、いつでも変更できます。

| 列 | 内容 |
|----|------|
| `id` | モード ID |
| `display_name` / `description` / `tags` / `sort_order` | 表示名・説明・バッジ・並び順 |
| `enabled` | false のとき受付を停止する |
| `consumes_credit` | 対戦時にプレイ回数（無料枠・クレジット）を消費するか |
| `rule` | 対戦に適用するルール（suit の `Rule` の全項目。`debug` を含む） |
| `card_restriction` | カード単体の制限（suit の `CardRestriction`） |
| `deck_restrictions` | デッキ全体の制限（suit の `DeckRestriction` の配列） |
| `rule_modifiers` | 特殊ルール（`[{ id, params }]`） |
| `deleted_at` | 論理削除日時 |

モード定義の型・解析・デッキ検証は suit の `types/matching` と `matching/` にあり、the-fool と the-magician で共通です。

モードの変更は次のように反映されます。

- 対戦はマッチング成立時のモード定義で固定されます（対戦中の編集は影響しません）。適用した定義は `matches.matching_mode_snapshot` に記録されます。
- 削除・無効化されたモードで待機中のプレイヤーは、キューから外され `MATCHING_004`（マッチングキャンセル）のエラーで通知されます。
- 制限の変更でデッキが条件を満たさなくなった待機中のプレイヤーも同様に外されます。

#### 特殊ルール

特殊ルールは任意のコードではなく、the-fool に実装済みの処理を ID で有効にする方式です。
定義（ID・表示名・パラメータ）は suit の `matching/modifiers.ts`、処理は the-fool の `src/package/core/rule-modifiers/index.ts` にあります。
実装のない特殊ルールを使うモードは読み込み時に除外されます。

| ID | 内容 | パラメータ |
|----|------|------------|
| `extraDrawOnTurnStart` | ターン開始時、通常のドローの後にターンプレイヤーが追加でカードを引く | `count`（1〜5）、`turns`（`all` / `even` / `odd`、ゲーム通算のターン数） |

#### デバッグ設定

`rule.debug.enable` が true のとき、`rule.debug.reveal.*` による情報公開が有効になります。
デバッグ操作（`DebugDraw` / `DebugMake` / `DebugDrive`）は `rule.debug.actions` が false でない場合だけ受け付けます（省略時は true）。
デバッグ操作を許可したルールの対戦は `matches.stats_excluded = true` で記録され、ランキング集計から除外されます。

## メッセージフロー

### 正常系: マッチング成立

```text
┌────────┐                              ┌────────┐
│ Client │                              │ Server │
└───┬────┘                              └───┬────┘
    │                                       │
    │  MatchingStartRequest                 │
    │  (mode, player, deck)                 │
    │──────────────────────────────────────>│
    │                                       │
    │  MatchingStartResponse                │
    │  (queueId, position)                  │
    │<──────────────────────────────────────│
    │                                       │
    │         ... 相手を待機中 ...           │
    │                                       │
    │  MatchingSuccess                      │
    │  (roomId, opponentName, mode)         │
    │<──────────────────────────────────────│
    │                                       │
    │   → Sync（ゲーム状態の同期）へ         │
```

### 正常系: マッチングキャンセル

```text
┌────────┐                              ┌────────┐
│ Client │                              │ Server │
└───┬────┘                              └───┬────┘
    │                                       │
    │  MatchingCancelRequest                │
    │──────────────────────────────────────>│
    │                                       │
    │  MatchingCancelResponse               │
    │<──────────────────────────────────────│
```

### 異常系: デッキバリデーションエラー

```text
┌────────┐                              ┌────────┐
│ Client │                              │ Server │
└───┬────┘                              └───┬────┘
    │                                       │
    │  MatchingStartRequest                 │
    │  (不正なデッキ構成)                    │
    │──────────────────────────────────────>│
    │                                       │
    │  Error                                │
    │  (MATCHING_INVALID_DECK)              │
    │<──────────────────────────────────────│
```

## クライアント → サーバー（リクエスト）

### MatchingStartRequest

マッチングキューへの参加を要求します。

```typescript
interface MatchingStartRequestPayload {
  type: 'MatchingStartRequest';
  mode: string; // matching_modes.id
  player: {
    name: string;    // プレイヤー名
    id: string;      // プレイヤーID
    deck: string[];  // カードIDの配列（40枚）
  };
  jokersOwned?: string[];  // 所持ジョーカーID（省略可）
}
```

**送信タイミング**: ユーザーがマッチングモードを選択し、マッチング開始ボタンを押したとき

**実装例**:

```typescript
function startMatching(mode: MatchingMode, player: Player, deck: string[]) {
  const payload: MatchingStartRequestPayload = {
    type: 'MatchingStartRequest',
    mode,
    player: {
      name: player.name,
      id: player.id,
      deck,
    },
  };

  socket.send(JSON.stringify(payload));
}
```

### MatchingCancelRequest

マッチングキューからの離脱を要求します。

```typescript
interface MatchingCancelRequestPayload {
  type: 'MatchingCancelRequest';
}
```

**送信タイミング**: ユーザーがマッチングキャンセルボタンを押したとき

**実装例**:

```typescript
function cancelMatching() {
  const payload: MatchingCancelRequestPayload = {
    type: 'MatchingCancelRequest',
  };

  socket.send(JSON.stringify(payload));
}
```

## サーバー → クライアント（レスポンス/通知）

### MatchingStartResponse

キューへの参加が成功したことを通知します。

```typescript
interface MatchingStartResponsePayload {
  type: 'MatchingStartResponse';
  queueId: string;   // キューID（キャンセル時の識別に使用）
  position: number;  // キュー内の順番
}
```

**受信時の処理**:

- マッチング待機画面に遷移
- キュー内順番の表示（任意）

### MatchingSuccess

マッチングが成立したことを通知します。

```typescript
interface MatchingSuccessPayload {
  type: 'MatchingSuccess';
  roomId: string;      // 作成されたルームID
  opponentName: string; // 対戦相手の名前
  mode: string; // matching_modes.id
}
```

**受信時の処理**:

- 対戦準備画面への遷移
- 対戦相手名の表示
- この後すぐに `Sync` メッセージが送信され、ゲーム状態の同期が開始される

### MatchingCancelResponse

キャンセルが成功したことを通知します。

```typescript
interface MatchingCancelResponsePayload {
  type: 'MatchingCancelResponse';
}
```

**受信時の処理**:

- モード選択画面などに戻る

### Error

エラーが発生したことを通知します。

```typescript
interface ErrorPayload {
  type: 'Error';
  errorCode: ErrorCode;
  message: string;
  details?: Record<string, unknown>;
  timestamp: number;
}
```

#### マッチング関連エラーコード

| エラーコード | 定数名 | 説明 | 対処方法 |
|------------|--------|------|---------|
| `MATCHING_001` | `MATCHING_ALREADY_QUEUED` | 既にマッチングキューに参加している | キャンセルしてから再度参加 |
| `MATCHING_002` | `MATCHING_QUEUE_NOT_FOUND` | キャンセル対象のキューが見つからない | 既にマッチングが成立した可能性 |
| `MATCHING_003` | `MATCHING_TIMEOUT` | マッチングがタイムアウトした | 再度マッチングを開始 |
| `MATCHING_004` | `MATCHING_CANCELLED` | マッチングがキャンセルされた | - |
| `MATCHING_005` | `MATCHING_INVALID_CRITERIA` | マッチング条件が無効 | リクエスト内容を確認 |
| `MATCHING_006` | `MATCHING_INVALID_DECK` | デッキがモードの条件を満たさない | デッキを再構成 |

**実装例**:

```typescript
function handleError(payload: ErrorPayload) {
  switch (payload.errorCode) {
    case 'MATCHING_006':
      // デッキエラー: details にエラー詳細が含まれる
      showDeckError(payload.message, payload.details);
      break;
    case 'MATCHING_001':
      // 既にキューに参加中: キャンセルを促す
      showAlreadyQueuedWarning();
      break;
    default:
      showGenericError(payload.message);
  }
}
```

## モード別デッキ制限

モードごとの制限は `matching_modes` テーブルの `card_restriction` と `deck_restrictions` で決まります。
初期データ（the-magician の `supabase/migrations/006_matching_modes.sql`）は次のとおりです。limited は廃止しました。

| モード | カード制限 | デッキ制限 | ルール |
|--------|-----------|-----------|--------|
| `freedom` | なし | なし | 既定 |
| `standard` | version >= 6（Ver.1.2以降） | 同名カード3枚まで | 既定 |
| `legacy` | version <= 14 | 同名カード3枚まで | 1stジョーカー・手札加算方式・自傷ダメージでゲージ増加・ライフ7 |

## 完全な実装例

```typescript
type MatchingMode = string; // matching_modes.id

interface MatchingState {
  isMatching: boolean;
  queueId: string | null;
  position: number | null;
}

class MatchingClient {
  private socket: WebSocket;
  private state: MatchingState = {
    isMatching: false,
    queueId: null,
    position: null,
  };

  constructor(socket: WebSocket) {
    this.socket = socket;
    this.setupMessageHandler();
  }

  private setupMessageHandler() {
    this.socket.addEventListener('message', (event) => {
      const payload = JSON.parse(event.data);
      this.handleMessage(payload);
    });
  }

  private handleMessage(payload: unknown) {
    const typed = payload as { type: string };

    switch (typed.type) {
      case 'MatchingStartResponse':
        this.handleMatchingStartResponse(payload as MatchingStartResponsePayload);
        break;
      case 'MatchingSuccess':
        this.handleMatchingSuccess(payload as MatchingSuccessPayload);
        break;
      case 'MatchingCancelResponse':
        this.handleMatchingCancelResponse();
        break;
      case 'Error':
        this.handleError(payload as ErrorPayload);
        break;
    }
  }

  // マッチング開始
  startMatching(mode: MatchingMode, player: Player, deck: string[]) {
    if (this.state.isMatching) {
      console.warn('既にマッチング中です');
      return;
    }

    const payload = {
      type: 'MatchingStartRequest',
      mode,
      player: {
        name: player.name,
        id: player.id,
        deck,
      },
    };

    this.socket.send(JSON.stringify(payload));
  }

  // マッチングキャンセル
  cancelMatching() {
    if (!this.state.isMatching) {
      console.warn('マッチング中ではありません');
      return;
    }

    const payload = {
      type: 'MatchingCancelRequest',
    };

    this.socket.send(JSON.stringify(payload));
  }

  private handleMatchingStartResponse(payload: MatchingStartResponsePayload) {
    this.state.isMatching = true;
    this.state.queueId = payload.queueId;
    this.state.position = payload.position;

    // UI更新: マッチング待機画面を表示
    this.onMatchingStarted?.(payload.position);
  }

  private handleMatchingSuccess(payload: MatchingSuccessPayload) {
    this.state.isMatching = false;
    this.state.queueId = null;
    this.state.position = null;

    // UI更新: 対戦開始画面へ遷移
    this.onMatchingSuccess?.(payload.roomId, payload.opponentName, payload.mode);
  }

  private handleMatchingCancelResponse() {
    this.state.isMatching = false;
    this.state.queueId = null;
    this.state.position = null;

    // UI更新: モード選択画面へ戻る
    this.onMatchingCancelled?.();
  }

  private handleError(payload: ErrorPayload) {
    if (payload.errorCode.startsWith('MATCHING_')) {
      this.state.isMatching = false;
      this.state.queueId = null;
      this.state.position = null;
    }

    // UI更新: エラー表示
    this.onError?.(payload.errorCode, payload.message, payload.details);
  }

  // コールバック（UIレイヤーで設定）
  onMatchingStarted?: (position: number) => void;
  onMatchingSuccess?: (roomId: string, opponentName: string, mode: MatchingMode) => void;
  onMatchingCancelled?: () => void;
  onError?: (code: string, message: string, details?: Record<string, unknown>) => void;
}
```

## MatchingStatus（リアルタイム配信）

サーバーは全接続クライアントに対して、マッチングキューの状況とアクティブなゲーム数をリアルタイムで配信します。

### MatchingStatusPayload

```typescript
interface MatchingStatusPayload {
  type: 'MatchingStatus';
  queues: Record<string, number>; // モード ID ごとの待機人数
  modes: MatchingModeDefinition[]; // 受け付けているモードの定義（並び順どおり）
  activeGames: number; // マッチングで作成された進行中の試合数
  timestamp: number;
}
```

### 配信タイミング

以下のイベント発生時に全クライアントに自動配信されます:

- プレイヤーがマッチングキューに参加したとき
- マッチングが成立したとき（キューの減少 + アクティブゲーム数の増加）
- プレイヤーがマッチングをキャンセルしたとき
- プレイヤーが切断してキューから削除されたとき
- マッチングルームが削除されたとき（全プレイヤー退室・切断時）
- 定期クリーンアップで空のルームが削除されたとき
- モード定義が変更されたとき（管理画面での編集を the-fool が読み込んだとき）

### オンデマンド取得

クライアントから `matchingStatus` アクションを送信することで、現在の状況を個別に取得できます。

```typescript
socket.send(JSON.stringify({
  action: { type: 'matchingStatus', handler: 'server' },
  payload: { type: 'MatchingStatusRequest' },
}));
```

### 実装例

```typescript
function handleMatchingStatus(payload: MatchingStatusPayload) {
  const totalWaiting = Object.values(payload.queues).reduce((sum, n) => sum + n, 0);

  updateUI({
    waitingPlayers: totalWaiting,
    activeGames: payload.activeGames,
    queuesByMode: payload.queues,
  });
}
```

## 関連ドキュメント

- [アーキテクチャ](./architecture.md) - プロジェクト構成の概要
- [環境構築](./getting-started.md) - 開発環境のセットアップ
