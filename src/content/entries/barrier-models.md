---
title: パス間の依存を Direct3D 12 のバリアに落とす
summary: CORTAOの中間画像を例に、書き込みを待つ場面と読み終わるまで再利用を待つ場面を分ける。
abstract: SyfEngineのCORTAOでは、準備パスが書いた深度と法線を本体が読み、最後のフィルターが同じ領域に別の値を書く。この依存を出発点に、Legacy BarriersとEnhanced Barriersが表現する情報を比較する。両方式の速度差は未計測である。
category: Comparison
published: 2026-11-30
updated: 2026-12-13
status: 技術解説
tags: [同期, リソース管理, Direct3D 12]
technologies: [Direct3D 12, Enhanced Barriers]
related: [syfengine-frame, gpu-timestamps]
references:
  - { title: Enhanced Barriers ／Microsoft DirectX-Specs, url: 'https://microsoft.github.io/DirectX-Specs/d3d/D3D12EnhancedBarriers.html' }
  - { title: Using Resource Barriers to Synchronize Resource States ／Microsoft Learn, url: 'https://learn.microsoft.com/en-us/windows/win32/direct3d12/using-resource-barriers-to-synchronize-resource-states-in-direct3d-12' }
---

## CORTAO で同じ画像を二度使う

SyfEngineのRenderGraphに登録したCORTAOの3パスを考えます。Prepareが深度と法線を画像Aに書き、MainがAを読んで画像Bに遮蔽の計算結果を書きます。FilterはBを読み、使い終わったAに最終結果を書き戻します。

ここには二つの依存があります。MainがAを読む前にPrepareの書き込みを見えるようにすることと、FilterがAを上書きする前にMainの読み出しを終えることです。後者ではAの内容を引き継がなくても、読み手が使い終えるまで領域を再利用できません。

## 状態と同期範囲の表現

描画先に使ったテクスチャをポストプロセスでサンプルするには、前の書き込みが後続の読み取りから正しく見える必要があります。Direct3D 12の2種類のバリアは、この依存関係を異なる粒度で記述します。以下は公式仕様に基づく比較です。

## 設計上のトレードオフ

| 観点 | Legacy Barriers | Enhanced Barriers |
| --- | --- | --- |
| 表現 | Transition Barrierに変更前後のリソース状態を渡す | 同期する処理段階、アクセス、テクスチャのレイアウトを指定する |
| 性能 | 状態の組み合わせから必要な同期が決まる | 対象を細かく指定できる。実際の時間差はパスとハードウェアで計測する必要がある |
| 画質 | 正しい順序で同じ描画を実行したときの出力が基準 | 同じ出力を維持できるか比較画像と検証レイヤーで確認する |
| 実装・保守 | 既存の状態追跡を利用できる | 各パスが何をいつ読み書きするかを明示し、レイアウトと一緒に追跡する |
| 互換性 | 従来のD3D12状態モデルを使う構成に適用できる | `D3D12_FEATURE_D3D12_OPTIONS12` の `EnhancedBarriersSupported` を確認する |

## 導入を判断する条件

既に状態追跡が動くレンダラーでは、依存がはっきりした一組のパスから両方式の比較を始められます。RenderGraphが各パスの読み書きを保持している場合、その情報から同期範囲を導く設計が候補になります。

検証では同じシーンとGPUを使い、出力画像、検証メッセージ、対象パスのGPU時間を記録します。この記事で示したのはAPI仕様と比較手順です。両方式の実測値は未取得です。
