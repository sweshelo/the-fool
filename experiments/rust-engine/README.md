# Rust 版エンジンの試作

[機械学習向け実行エンジンの検討](../../docs/ml-engine.md) の根拠にした試作です。本番用ではありません。

対応しているのは、効果つきカード 25 種と、効果を持たないユニットだけです。進化・ジョーカー・紫ゲージ・複製・特殊召喚・ウィルス・起動・コスト増減は入っていません。

```bash
# TS 版で対局を書き出す（リポジトリのルートで実行）
bun run scripts/bench/selfplay.ts --deck subset --patch 2 --games 1500 --warmup 0 --seed 11 --dump /tmp/fool-dump

cd experiments/rust-engine
cargo build --release

# 同じ対局を再生し、1 手ごとに TS 版と状態を比べる
./target/release/fool-engine-prototype verify /tmp/fool-dump

# 速度を測る: <秒> <スレッド数> <inline|tape> [vanilla]
./target/release/fool-engine-prototype bench /tmp/fool-dump 4 1 tape
```

- `inline`: 選択にその場で乱数で答える。ロールアウト用
- `tape`: 選択のたびに中断して外から答えをもらい、操作の先頭からやり直す。学習・探索用
