# JourneyLog Movie

旅の写真・動画を選ぶだけで、**各クリップ2.0秒の自動トリミング × 経路の自動プロット × 透過地図 ON/OFF の瞬時切替 × 日英の自動字幕**を備えた縦型Vlogを即生成する、JourneyNote の動画作成機能（MVP）。

Expo (React Native) 実装。デザイン仕様: [`JourneyLog Movie UI.dc.html`] / 要件: `requirements_vlog.md`。

## 画面フロー（6ステップ）

1. **メディア一括選択** — カメラロールから写真・動画を複数インポート
2. **自動2.0秒トリミング** — 全クリップを2.0秒に切り出し、撮影日時順に自動整列
3. **地図 ON/OFF 瞬時切替** — クリップを「移動/場所」で判別、透過地図をフェードなしで切替
4. **日英 自動字幕** — 日本語 / English / なし をワンタップ切替
5. **経路プロット** — Exif位置情報から自動プロット ＋ 地名検索で手動追加
6. **プレビュー＆書き出し** — 縦型9:16・アウトロ・プレミアム設定

## 実装している主な機能

- `expo-image-picker` による写真・動画の複数選択
- `expo-media-library` / EXIF からの撮影日時・GPS取得
- 距離・速度ベースの **移動(transit) / 場所(spot) 自動判別**（`src/logic/geo.ts`）
- 位置情報・移動手段に連動した **日英字幕の自動生成**（`src/logic/subtitles.ts`）
- `expo-location` による地名ジオコーディング / 逆ジオコーディング
- `react-native-svg` によるミニマル透過地図テーマ（白線ルート＋乗り物アイコン）
- `expo-video` を使った合成プレビュー（メディア＋地図レイヤー＋字幕）

## セットアップ

```bash
npm install
npx expo start --offline   # ローカル環境では --offline 推奨（manifest取得の安定化）
```

- iOSシミュレータ: `i` / Androidエミュレータ: `a` / 実機: Expo Go でQRを読み取り
- 写真選択・GPS・地名検索は実機またはシミュレータでの権限許可が必要です

## 既知の制約

- 複数クリップを結合した実MP4の書き出しは、ネイティブのFFmpegを含む dev build が必要（Expo Go の管理ワークフロー外）。アプリ内の合成プレビューがライブレンダリング結果で、書き出しはハイライト素材の保存／共有に対応。

## スタック

Expo SDK 56 · React Native 0.85 · TypeScript
