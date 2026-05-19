# 英語物語ツール (PWA)

カード検索・ステージ検索・ゆる名検索を一つのアプリにまとめた、モバイルファーストの PWA (Progressive Web App) です。

## 特徴

- **3モード切替**: ボトムタブで「🔍 カード検索」「⚔️ ステージ検索」「🏷️ ゆる名検索」を切り替え
- **PWA対応**: ホーム画面に追加するとネイティブアプリのように起動・オフライン動作
- **データ永続化**: 入力内容や収集IDリストは自動で保存される（同じ端末で再起動しても残る）
- **モバイル最適化**: タッチ操作・safe area・iOS Safari の自動ズーム回避
- **オフライン動作**: 一度開けば外部CDNファイルもキャッシュされ、ネット無しでも動く

## 同梱ファイル

```
.
├── index.html               ← アプリ本体
├── manifest.webmanifest     ← PWA manifest
├── sw.js                    ← Service Worker (オフライン対応)
├── cards.json               ← カードデータ (約 2,300 件 / カード検索＆ステージ検索用)
├── cards-yuru.json          ← カードデータ (約 2,330 件 / ゆる名検索用)
├── favicon.svg
├── icons/
│   ├── icon-192.png
│   ├── icon-512.png
│   └── icon-maskable-512.png
└── tools/
    └── encrypt-data.mjs     ← パスワード保護用の暗号化スクリプト (任意)
```

## デプロイ方法

PWA は **HTTPS 経由でアクセスする必要があります**（`localhost` は例外）。一番手軽な方法を 3 つ挙げます。

### 1. Netlify Drop（一番速い）

1. https://app.netlify.com/drop にアクセス
2. このフォルダごとドラッグ＆ドロップ
3. すぐに HTTPS な URL が発行される

### 2. GitHub Pages（無料・継続運用向け）

1. 新しい GitHub リポジトリを作成
2. このフォルダの中身を全部 push
3. リポジトリの Settings → Pages → Source を `main` ブランチに設定
4. 数分後 `https://<username>.github.io/<repo>/` でアクセス可能

### 3. ローカルで試す（同一PCのみ）

`index.html` を直接ダブルクリックでは Service Worker / `fetch("./cards.json")` が動かないので、簡易サーバーを立てる必要があります。

```bash
# Python があれば
cd <このフォルダ>
python3 -m http.server 8080

# ブラウザで http://localhost:8080/ にアクセス
```

## ホーム画面に追加（インストール）

### iPhone (Safari)

1. Safari でアクセス
2. 共有ボタン (□↑) → 「ホーム画面に追加」

### Android (Chrome)

1. Chrome でアクセス
2. メニュー → 「アプリをインストール」もしくは画面下部に出る「ホーム画面に追加」

インストールするとアドレスバーが消え、ネイティブアプリのように使えます。

## 使い方

### カード検索モード 🔍

1. カード名の一部を入力（例: `伝説の`）
2. ヒットしたカードの右の **「+ ID」** ボタンをタップして収集
3. 下部の収集リストに溜まったら **「IDをコピー」** でカンマ区切りの ID をクリップボードへ
4. ステージ検索モードに切り替えて貼り付ければ編成プレビューが見られる

### ステージ検索モード ⚔️

1. ID をカンマ区切りで貼り付け（例: `149, 311, 476, 625`）
2. パーティ編成（1 / 2 / 3 / 3...の段組み）でカード詳細が表示される
3. HP合計・pow合計、認識/不明件数も確認できる

### ゆる名検索モード 🏷️

1. ID（数字のみ）または カード名の一部を入力
2. 1件のみヒット → 詳細カード表示（属性・レアリティ・コスト・HP/STR・リーダースキル・ノーマルスキル）
3. 複数ヒット → リストから選んで詳細へ

入力内容は自動で保存されるため、アプリを閉じても次回開いた時にそのまま戻ります。

## オフライン動作について

初回アクセス時のみネット接続が必要です（React/Babel を CDN から取得するため）。
一度ロードに成功すれば Service Worker がそれらをキャッシュし、以降はネット無しでも動作します。

ホーム画面に追加してから、機内モードで起動してみると確認できます。

## 技術メモ

- React 18 + フックのみのシンプル構成
- ビルドツール不使用（Babel standalone をブラウザで動かす方式）
- Service Worker は cache-first 戦略でオフライン動作（CDN含む）
- データは `cards.json` に統合済み（約 370KB）
- `localStorage` に入力・収集データを永続化

## セキュリティ強化（オプション）

このアプリは React・Babel を CDN (unpkg.com) から読み込みます。万が一 unpkg が侵害された場合に備えて、**SRI (Subresource Integrity)** を設定すると、改ざんされたファイルの実行をブラウザがブロックしてくれます。

### SRIハッシュの取得と設定

`index.html` 内の以下3つの script タグの `data-sri-todo="set-integrity-here"` を、本物の `integrity="sha384-..."` 属性に置き換えます。

ハッシュは [srihash.org](https://www.srihash.org/) に以下のURLを順に貼り付けて生成できます:

```
https://unpkg.com/react@18.3.1/umd/react.production.min.js
https://unpkg.com/react-dom@18.3.1/umd/react-dom.production.min.js
https://unpkg.com/@babel/standalone@7.24.7/babel.min.js
```

または、コマンドラインで以下を実行（macOS / Linux）:

```bash
for url in \
  "https://unpkg.com/react@18.3.1/umd/react.production.min.js" \
  "https://unpkg.com/react-dom@18.3.1/umd/react-dom.production.min.js" \
  "https://unpkg.com/@babel/standalone@7.24.7/babel.min.js"
do
  echo "$url"
  echo -n "  sha384-"
  curl -sL "$url" | openssl dgst -sha384 -binary | openssl base64 -A
  echo
done
```

得られたハッシュを `index.html` の各スクリプトタグに貼り付けます。例:

```html
<script crossorigin="anonymous" referrerpolicy="no-referrer"
  src="https://unpkg.com/react@18.3.1/umd/react.production.min.js"
  integrity="sha384-XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX"></script>
```

これで CDN が改ざんされても、ハッシュが一致しないファイルはブラウザが実行を拒否します。

### CSP (Content Security Policy)

`index.html` には CSP の `<meta>` タグが設定済みで、以下のような防御をしています:

- スクリプトの読み込み元を自分自身と unpkg.com のみに制限
- データ送信先を自分自身のみに制限（`connect-src 'self'`）
- `<iframe>` 埋め込み禁止、フォーム送信禁止
- 万が一 XSS が発生しても、外部にデータを盗み出せない

Babel standalone を使う以上、`'unsafe-eval'` は外せません。これを完全に排除したい場合は、ビルド時に JSX を JS に変換する構成 (Vite等) への移行を検討してください。

## パスワード保護を有効にする（任意）

カジュアルな目隠しとして、データファイルを AES-GCM 暗号化して、起動時にパスワード入力を求めるようにできます。

仕組み:
- `cards.json` `cards-yuru.json` を `tools/encrypt-data.mjs` で暗号化 → `.enc` ファイル生成
- 暗号化ファイルがあると、アプリは起動時にパスワード入力画面を表示
- 正しいパスワードで両方のファイルが復号できれば、アプリが使えるようになる
- 入力したパスワードは sessionStorage に保存（タブを閉じれば消える）

### 設定手順

```bash
# 1. このフォルダに移動
cd eigo-pwa-standalone

# 2. お好きなパスワードで暗号化
node tools/encrypt-data.mjs "好きなパスワード"
# → cards.json.enc と cards-yuru.json.enc が生成される

# 3. ★重要★ 平文ファイルを削除
rm cards.json cards-yuru.json

# 4. デプロイ（このフォルダごと Netlify Drop 等にアップロード）
```

これでサイトを開くとパスワード画面が出ます。

### セキュリティの注意

- **これは「カジュアルな目隠し」程度のセキュリティです**。アプリのソース (`index.html`) は誰でも見られますが、データは暗号化されているのでパスワードがないと中身が読めません
- **PBKDF2 200,000回 + AES-GCM 256bit** を使っており、ブルートフォース攻撃には十分耐えられます
- **ただし、推測されやすいパスワード（"password", "12345" 等）はダメ**。最低でも10文字以上のランダムな文字列を推奨
- **パスワードを忘れると復元不可**です (このアプリはパスワード保存しないので、紛失すると暗号化前のデータからやり直し)
- 平文の `cards.json` `cards-yuru.json` をデプロイから削除し忘れると、暗号化の意味がなくなります

### パスワード変更/解除

- パスワード変更: 元の `cards.json` `cards-yuru.json` から再度 `encrypt-data.mjs` を新しいパスワードで実行 → 古い `.enc` を上書き
- パスワード解除: 平文の `cards.json` `cards-yuru.json` を再度配置し、`.enc` ファイルを削除する

## データ更新時

`cards.json` または `cards-yuru.json` を新しいデータで上書きしてデプロイし直せば反映されます。
ブラウザ側のキャッシュを更新するには：

- Service Worker は新しい `index.html` を取得すると自動的に内容を更新します
- 強制的にやり直したい場合は、ブラウザの「サイトデータを削除」を実行
- もしくは `sw.js` 内の `CACHE_NAME` の数字を上げてデプロイ（例: `eigo-tool-v2` → `eigo-tool-v3`）
