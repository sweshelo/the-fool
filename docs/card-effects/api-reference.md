# API リファレンス

カード効果を実装する際に使用する主要なクラスとメソッドのリファレンスです。

## 目次

1. [Effect クラス](#effect-クラス)
2. [EffectHelper クラス](#effecthelper-クラス)
3. [PermanentEffect クラス](#permanenteffect-クラス)
4. [System クラス](#system-クラス)
5. [EffectTemplate クラス](#effecttemplate-クラス)

---

## Effect クラス

`Effect` クラスは、ゲームの基本的な操作（破壊、移動、ダメージなど）を提供します。

### 基本原則

- ゲームオブジェクトを**直接操作してはいけません**
- 必ず `Effect` クラスのメソッドを使用してください

### メソッド一覧

#### `Effect.damage()`

対象にダメージを与えます。

```typescript
static damage(
  stack: Stack,
  source: Card,
  target: Unit,
  value: number,
  type: 'effect' | 'battle' = 'effect'
): boolean | undefined
```

**パラメータ:**

- `stack` - 親スタック
- `source` - ダメージを与える効果を発動したカード
- `target` - ダメージを受けるユニット
- `value` - ダメージ量
- `type` - ダメージのタイプ（`'effect'` または `'battle'`、デフォルトは `'effect'`）

**返り値:**

- `true` - 対象が破壊された場合
- `false` - 対象が破壊されなかった場合

**使用例:**

```typescript
// 対戦相手のユニットに3000ダメージ
Effect.damage(stack, stack.processing, target, 3000);
```

**自動処理:**

- 【不滅】【秩序の盾】【王の治癒力】などの耐性チェック
- 【オーバーヒート】によるダメージ2倍処理
- BP が 0 以下になった場合の自動破壊

---

#### `Effect.modifyBP()`

対象の BP を操作します。

```typescript
static modifyBP(
  stack: Stack,
  source: Card,
  target: Unit,
  value: number,
  option: ModifyBPOption
)
```

**パラメータ:**

- `stack` - 親スタック
- `source` - BP を変動させる効果を発動したカード
- `target` - BP が変動するユニット
- `value` - 操作量（正の値で増加、負の値で減少）
- `option` - オプション（後述）

**option の種類:**

```typescript
// 基本BPを変更（永続的な変更）
{ isBaseBP: true }

// イベントベースの変更（ターン終了時まで、など）
{ event: 'turnEnd', count: 1 }

// sourceベースの変更（永続効果用）
{ source: { unit: self.id } }
```

**使用例:**

```typescript
// ターン終了時までBP+2000
Effect.modifyBP(stack, self, target, 2000, {
  event: 'turnEnd',
  count: 1
});

// 永続効果でBP+1000（フィールドにいる間）
Effect.modifyBP(stack, self, self, 1000, {
  source: { unit: self.id }
});

// 基本BPを+500（永続的）
Effect.modifyBP(stack, self, target, 500, {
  isBaseBP: true
});
```

---

#### `Effect.break()`

ユニットを破壊します。

```typescript
static break(
  stack: Stack,
  source: Card,
  target: Unit,
  cause: 'effect' | 'damage' | 'modifyBp' | 'battle' | 'death' | 'system' = 'effect'
): void
```

**パラメータ:**

- `stack` - 親スタック
- `source` - 効果の発動元
- `target` - 破壊の対象
- `cause` - 破壊の原因（通常は `'effect'` を使用）

**使用例:**

```typescript
// 対戦相手のユニットを破壊
Effect.break(stack, stack.processing, target);
```

**自動処理:**

- 【破壊効果耐性】のチェック
- `onBreak` イベントの発火

---

#### `Effect.delete()`

ユニットを消滅させます。

```typescript
static delete(stack: Stack, source: Card, target: Unit): void
```

**パラメータ:**

- `stack` - 親スタック
- `source` - 効果の発動元
- `target` - 消滅の対象

**使用例:**

```typescript
// 対戦相手のユニットを消滅
Effect.delete(stack, stack.processing, target);
```

---

#### `Effect.bounce()`

ユニットを手札やデッキに戻します。

```typescript
static bounce(
  stack: Stack,
  source: Card,
  target: Unit,
  location: 'hand' | 'deck' | 'trigger' = 'hand'
): void
```

**パラメータ:**

- `stack` - 親スタック
- `source` - 効果の発動元
- `target` - 移動の対象
- `location` - 移動先（`'hand'`、`'deck'`、`'trigger'`）

**使用例:**

```typescript
// 対戦相手のユニットを手札に戻す
Effect.bounce(stack, stack.processing, target, 'hand');

// 自分のユニットをデッキに戻す
Effect.bounce(stack, stack.processing, self, 'deck');
```

---

#### `Effect.move()`

カードを任意の場所に移動させます。

```typescript
static move(
  stack: Stack,
  source: Card,
  target: Card,
  location: 'hand' | 'trash' | 'deck' | 'delete' | 'trigger'
): void
```

**使用例:**

```typescript
// 手札のカードを捨札に移動
Effect.move(stack, stack.processing, card, 'trash');
```

---

#### `Effect.keyword()`

キーワード能力を付与します。

```typescript
static keyword(
  stack: Stack,
  source: Card,
  target: Unit,
  keyword: KeywordEffect,
  params?: KeywordOptionParams
): void
```

**パラメータ:**

- `keyword` - キーワード名（例: `'迅速'`、`'沈黙'`、`'不滅'`）
- `params` - オプションパラメータ

**使用例:**

```typescript
// 【迅速】を付与
Effect.keyword(stack, self, self, '迅速');

// ターン終了時まで【次元干渉】を付与
Effect.keyword(stack, self, target, '次元干渉', {
  event: 'turnEnd',
  count: 1
});
```

---

#### `Effect.summon()`

ユニットを特殊召喚します。

```typescript
static async summon(
  stack: Stack,
  source: Card,
  target: Unit
): Promise<void>
```

**使用例:**

```typescript
// 捨札からユニットを特殊召喚
await Effect.summon(stack, stack.processing, unit);
```

---

#### `Effect.activate()`

ユニットの行動権を操作します。

```typescript
static activate(
  stack: Stack,
  source: Card,
  target: Unit,
  active: boolean
): void
```

**パラメータ:**

- `active` - `true` で行動権付与、`false` で行動権消費

**使用例:**

```typescript
// 行動権を付与
Effect.activate(stack, self, target, true);

// 行動権を消費
Effect.activate(stack, self, target, false);
```

#### `Effect.modifyCost()`

手札・トリガーゾーンにあるカードのコストを固定値で操作します。

```ts
static modifyCost(
  target: Card,
  value: number,
  option?: DeltaConstructorOptionParams,
)
```

#### `Effect.dynamicCost()`

手札・トリガーゾーンにあるカードのコストを動的な値で操作します。
効果の発生源 `source` と、差分計算を行う計算機 `calculator` が必須パラメータです。 

この効果は `PermanentEffect` と併用することが前提です。効果の発生源は `PermanentEffect.mount` の第2引数に与えるオブジェクトの `effect` 関数に引き渡される `source` をそのまま渡すことを想定しています。  

カード効果の上下限はシステム側で自動的に考慮されます。

```ts
static dynamicCost(
  target: Card,
  option: { source: DeltaSource } & { calculator: DeltaCalculator }
)
```

**使用例:**

```ts
// 自身の所有者の消滅カードの数 × -1 を返却する差分計算関数
const calculator = (self: Card) => -self.owner.delete.length;

// PermanentEffect.mount() で必要になった際に自動的に効果を適用
PermanentEffect.mount(self, {
  // 関数 effect が受け取る source を dynamicCost にそのまま渡す
  effect: (card, source) => Effect.dynamicCost(card, { source, calculator }),
  effectCode: 'ドラゴニックオーラ',
  targets: ['self'],
});
```

---

## EffectHelper クラス

`EffectHelper` クラスは、ユニットの選択、ランダム処理などのユーティリティを提供します。

### メソッド一覧

#### `EffectHelper.isUnitSelectable()`

ユニットを選択する効果を発動可能かチェックします。

```typescript
static isUnitSelectable(
  core: Core,
  filter: ((unit: Unit) => boolean) | 'owns' | 'opponents' | 'all',
  selector: Player,
  count: number = 1,
  option: UnitPickOption = {}
): boolean
```

**パラメータ:**

- `core` - コアオブジェクト
- `filter` - 独自のフィルタ関数 または フィルタキーワード
- `selector` - 選択を行うプレイヤー
- `count` - 必要なユニット数（デフォルト: 1）
- `option.excludeLeaving` - 離脱が決まっているユニットを候補から除く（デフォルト: `true`）

**使用例:**

```typescript
// 対戦相手のLv3以上のユニットを選択可能か調べる
if(EffectHelper.isUnitSelectable(
  stack.core,
  unit => unit.owner.id === opponent.id && unit.lv >= 3,
  owner
)) {
  // ...
};
```

**自動処理:**

- 【加護】を持つユニットを除外
- 破壊などで離脱が決まっているユニットを除外（`excludeLeaving: false` で候補に含める）

**離脱が決まっているユニットも選べる効果:**

破壊・消滅した時に対象を取る効果は、同時に破壊された別のユニットを選べることがあります。消滅・手札に戻す・【複製】のように離脱中のユニットにも効く場合は、`isUnitSelectable()` と `pickUnit()` の両方に `excludeLeaving: false` を指定します（例: 1-4-314 人柱のシズク）。

---

#### `EffectHelper.pickUnit()`

フィールド上のユニットから1体以上を選択します。【加護】【セレクトハック】を自動的に考慮します。

```typescript
static async pickUnit(
  stack: Stack,
  player: Player,
  filter: UnitPickFilter,
  title: string,
  count: number = 1,
  option: UnitPickOption = {}
): Promise<[Unit, ...Unit[]]>
```

**パラメータ:**

- `stack` - スタック
- `player` - 選択を行うプレイヤー
- `filter` - 選択を絞り込むフィルター または フィルタキーワード
- `title` - UI に表示するメッセージ
- `count` - 選択するユニット数（デフォルト: 1）
- `option.excludeLeaving` - 離脱が決まっているユニットを候補から除く（デフォルト: `true`）

**使用例:**

```typescript
// 選択可能なユニットが存在するかチェック
// 選択可能なユニットが存在しない場合は発動しない
if (!EffectHelper.isUnitSelectable(stack.core, 'opponents', stack.processing.owner)) return;

await System.show(stack, 'カード名', '破壊');

// ユニットを選択
const [target] = await EffectHelper.pickUnit(
  stack,
  owner,
  'opponents',
  '破壊するユニットを選択'
);

// 効果実行
Effect.break(stack, stack.processing, target);
```

---

#### `EffectHelper.selectCard()`

フィールド以外のカード（手札、捨札など）から選択します。

```typescript
static async selectCard(
  stack: Stack,
  player: Player,
  targets: Card[],
  title: string,
  count: number = 1
): Promise<[Card, ...Card[]]>
```

**使用例:**

```typescript
// 手札からカードを選択
const [card] = await EffectHelper.selectCard(
  stack,
  owner,
  owner.hand,
  '捨てるカードを選択'
);

// 捨札に移動
Effect.move(stack, stack.processing, card, 'trash');
```

---

#### `EffectHelper.random()`

配列からランダムに要素を選択します。

```typescript
static random<T>(targets: T[], number = 1): T[]
```

**パラメータ:**

- `targets` - 選択元の配列
- `number` - 選択する要素数（デフォルト: 1）

**使用例:**

```typescript
// 対戦相手のユニットからランダムに1体選択
const [target] = EffectHelper.random(opponent.field);

// 対戦相手のユニットからランダムに2体選択
const targets = EffectHelper.random(opponent.field, 2);
```

---

#### `EffectHelper.shuffle()`

配列をシャッフルします。

```typescript
static shuffle<T>(targets: T[]): T[]
```

**使用例:**

```typescript
const shuffled = EffectHelper.shuffle(player.deck);
```

---

#### `EffectHelper.exceptSelf()`

自身以外のすべてのユニットに効果を適用します。

```typescript
static exceptSelf(
  core: Core,
  card: Unit,
  effect: (unit: Unit) => void
): void
```

**使用例:**

```typescript
// 自身以外の全てのユニットのBPを-1000
EffectHelper.exceptSelf(stack.core, self, (unit) => {
  Effect.modifyBP(stack, self, unit, -1000, {
    event: 'turnEnd',
    count: 1
  });
});
```

---

#### `EffectHelper.isBreakByEffect()`

破壊が効果によるものかを判定します。

```typescript
static isBreakByEffect(stack: Stack): boolean
```

**使用例:**

```typescript
onBreak: async (stack: StackWithCard<Unit>) => {
  // 効果による破壊でない場合は発動しない
  if (!EffectHelper.isBreakByEffect(stack)) return;

  await System.show(stack, 'カード名', '効果発動');
  // 実装
}
```

#### `EffectHelper.presence()`

スタックの `source` / `target` となったユニットが、解決時点でどういう状態にあるかを返します。

スタック生成時点の `generation` と比べるため、一度フィールドを離れて再びフィールドに出たユニットは、同じ Unit オブジェクトであっても `'gone'` と判定されます（例: 自身の効果で破壊 → 破壊に反応するカードで特殊召喚）。

```typescript
static presence(stack: Stack, target: Card | Player | undefined): Presence | undefined

type Presence = 'present' | 'leaving' | 'gone';
```

| 戻り値 | 意味 |
| --- | --- |
| `'present'` | スタック生成時と同一個体のままフィールドに存在し、離脱予定もない |
| `'leaving'` | 同一個体のままフィールドに存在するが、フィールドを離れることが確定している |
| `'gone'` | フィールドを離れた |
| `undefined` | `target` が Unit でない、またはスタックの `source` / `target` のいずれでもない |

**使用例:**

```typescript
onDrive: async (stack: StackWithCard<Unit>) => {
  // 召喚されたユニットが解決時点でも場に残っている場合のみ発動する
  if (EffectHelper.presence(stack, stack.target) !== 'present') return;

  await System.show(stack, 'カード名', '効果発動');
  // 実装
}
```

---

## PermanentEffect クラス

`PermanentEffect` クラスは、fieldEffect及びhandEffectを簡単に実装するためのクラスで、冪等性を担保した関数呼び出しの機能を提供します。

### メソッド一覧

#### `PermanentEffect.mount()`

永続効果を登録します。

```typescript
static mount(
  source: Card,
  details: EffectDetails
): void
```

**パラメータ:**
- `source` - 効果の発動元
- `details` - 効果の詳細オブジェクト

**使用例:**

```typescript
// フィールド効果：ライフが6以下の時、天使ユニットに加護を与える
fieldEffect: (stack: StackWithCard<Unit>): void => {
  PermanentEffect.mount(stack.processing, {
    effect: (target, source) => {
      if (target instanceof Unit)
        Effect.keyword(stack, stack.processing, target, '加護', { source });
    },
    effectCode: 'エンジェリックシールド',
    condition: target =>
      target.catalog.species?.includes('天使') && stack.processing.owner.life.current <= 6,
    targets: ['owns'],
  });
},
```

---

## System クラス

`System` クラスは、UI 表示や選択プロンプトを提供します。

### メソッド一覧

#### `System.show()`

効果内容をクライアントに表示します。

```typescript
static async show(
  stack: Stack,
  title: string,
  message: string
): Promise<void>
```

**パラメータ:**

- `stack` - スタック
- `title` - 効果名（通常はカード名）
- `message` - 効果内容の簡潔な説明

**使用例:**

```typescript
await System.show(stack, 'ジャンプーダンス', '手札に戻す');
```

**重要:**

- 通常効果では必ず `System.show()` を呼び出す必要があります
- 効果を最後まで発動できることが確定してから呼び出します
- 1つの効果中に1度だけ呼び出します

---

#### `System.prompt()`

プレイヤーに選択肢を提示します。

> [!Caution]
> これはシステム用のメソッドですので、原則使用しないでください。
> 代わりに `EffectHelper.choice()` や `EffectHelper.pickUnit()` を利用します。

---

## EffectTemplate クラス

`EffectTemplate` クラスは、頻出する効果のテンプレートを提供します。

### メソッド一覧

#### `EffectTemplate.draw()`

プレイヤーにカードを1枚ドローさせます。

```typescript
static draw(player: Player, core: Core): Card | void
```

**使用例:**

```typescript
// 1枚ドロー
EffectTemplate.draw(owner, stack.core);

// 2枚ドロー
EffectTemplate.draw(owner, stack.core);
EffectTemplate.draw(owner, stack.core);
```

---

#### `EffectTemplate.revive()`

捨札からカードを手札に加えます（リバイブ効果）。

```typescript
static async revive(stack: StackWithCard, count: number = 1): Promise<void>
```

**パラメータ:**

- `count` - 回収する枚数（デフォルト: 1）

**使用例:**

```typescript
// 捨札から1枚手札に加える
await EffectTemplate.revive(stack);

// 捨札から2枚手札に加える
await EffectTemplate.revive(stack, 2);
```

---

#### `EffectTemplate.reinforcements()`

デッキから条件に合うカードをサーチします（援軍効果）。

```typescript
static reinforcements(
  stack: Stack,
  player: Player,
  match: ReinforcementMatcher
): Card | undefined
```

**ReinforcementMatcher:**

```typescript
interface ReinforcementMatcher {
  color?: number;      // 色
  species?: Species;   // 種族
  type?: Omit<Catalog['type'], 'joker'>[];  // タイプ
}
```

**使用例:**

```typescript
// デッキから青属性のカードをサーチ
const card = EffectTemplate.reinforcements(stack, owner, {
  color: Color.BLUE
});

// デッキから【武身】をサーチ
const card = EffectTemplate.reinforcements(stack, owner, {
  species: '武身'
});
```

---

## 共通パターン

### ユニット選択と効果実行の基本パターン

```typescript
onDriveSelf: async (stack: StackWithCard<Unit>) => {
  const self = stack.processing;
  const owner = self.owner;
  const opponent = owner.opponent;

  // 1. 選択可能なユニットをフィルタリング
  // 2. 選択可能なユニットが存在しない場合は発動しない
  if (EffectHelper.isUnitSelectable(stack.core, 'opponents', owner)) return;

  // 3. 効果表示
  await System.show(stack, 'カード名', '破壊');

  // 4. ユニット選択
  const [target] = await EffectHelper.pickUnit(
    stack,
    owner,
    'opponents',
    '破壊するユニットを選択'
  );

  // 5. 効果実行
  Effect.break(stack, self, target);
}
```

### 永続効果の基本パターン

`PermanentEffect.mount()` を利用します。

```typescript
fieldEffect: (stack: StackWithCard<Unit>) => {
  PermanentEffect.mount(stack.processing, {
  targets: ['owns'],
  effect: (unit, source) => {
    if (unit instanceof Unit) {
      Effect.modifyBP(stack, stack.processing, unit, 1000, { source });
    }
  },
  effectCode: 'サポーター／天使',
  condition: target => target.catalog.species?.includes('天使') ?? false,
});
}
```

### 選略・選告の基本パターン

`EffectHelper.choice()` を利用します。

```typescript
onDriveSelf: async (stack: StackWithCard<Unit>) => {
  const choice = await EffectHelper.choice(stack, stack.processing.owner, '選略・魔校法度', [
    { id: '1', description: '【悪魔】ユニットを1枚引く' },
    {
      id: '2',
      description: 'CP-1\n【スピードムーブ】を得る\n【悪魔】ユニットを1枚引く',
      condition: owner.cp.current >= 1,
    },
  ]);

  switch(choice){
    case '1': {
      // ...
    }
    case '2': {
      // ...
    }
  }
}
```

---

## 次のステップ

- [カード効果実装ガイド](./implementation-guide.md) - 実装の詳細ルール
- [実装例](./examples.md) - 実際のカード効果の実装例

## 関連ドキュメント

- [アーキテクチャ](../architecture.md)
- [環境構築](../getting-started.md)

