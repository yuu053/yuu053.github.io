import { readFileSync } from "node:fs";

const folder = "assets/sponza-ao/";
const cases = [
  { code: "Off", name: "AOなし", change: "—", view: "柱や鉢の周囲に元からある陰影を確認できる基準画像。" },
  { code: "SSAO", name: "SSAO", change: "6.31%", view: "柱の下端と床の境に細い影が付き、鉢の脇には明るい床が残る。" },
  { code: "GTAO", name: "GTAO", change: "25.51%", view: "鉢の奥の床まで影が広がり、柱の根元がなだらかに暗くなる。" },
  { code: "CORTAO", name: "CORTAO", change: "16.65%", view: "鉢の溝と柱の根元に陰影が付き、葉や石の表面には細かな粒が見える。" },
];

// 表と配布CSVの数値を揃える。各行は1回の実行で得た76フレームの中央値。
const csv = readFileSync(new URL("./assets/sponza-ao/runs.csv", import.meta.url), "utf8");
const [columns, ...lines] = csv.trim().split(/\r?\n/).map((line) => line.split(","));
const runs = lines.map((cells) => Object.fromEntries(columns.map((name, index) => [name, cells[index]])));

function medianFor(method, metric) {
  const values = runs.filter((row) => row.method === method).map((row) => Number(row[metric]));
  values.sort((a, b) => a - b);
  return values[2].toFixed(3);
}

function runTable(metric, caption) {
  const body = [1, 2, 3, 4, 5].map((run) => {
    const values = cases.map(({ code }) => {
      const row = runs.find((entry) => Number(entry.run) === run && entry.method === code);
      return `<td>${Number(row[metric]).toFixed(3)}</td>`;
    }).join("");
    return `<tr><th scope="row">${run}回目</th>${values}</tr>`;
  }).join("");
  const header = cases.map(({ name }) => `<th scope="col">${name}</th>`).join("");
  return `<table><caption>${caption}</caption><thead><tr><th scope="col">測定回</th>${header}</tr></thead><tbody>${body}</tbody></table>`;
}

export const sponzaAO = {
  route: "projects/syfengine/ao/",
  title: "SponzaのAO比較",
  description: "SyfEngineでAOなし・SSAO・GTAO・CORTAOの陰影とGPU時間を比較。Sponzaの固定視点で各5回計測し、完成画像と1,520フレームのデータを公開しています。",
  image: { file: "sponza-ao/comparison.webp", alt: "Sponzaの同じ回廊を4条件で描画した比較画像" },
  render(link) {
    const asset = (name) => link(folder + name);
    const choices = cases.map(({ code, name }, index) =>
      `<input class="ao-choice" type="radio" name="ao-view" id="ao-${code}"${index === 0 ? " checked" : ""}><label for="ao-${code}">${name}</label>`
    ).join("\n");
    const images = cases.map(({ code, name, view }, index) => {
      const file = code.toLowerCase();
      return `<figure class="product-image ao-frame" id="image-${code}">
        <img src="${asset(file + "-960.webp")}" width="960" height="540" alt="Sponza回廊、${name}。${view}" ${index ? 'loading="lazy"' : 'fetchpriority="high"'}>
        <figcaption><span>${view}</span><a href="${asset(file + ".webp")}">原寸 1920 × 1080</a></figcaption>
      </figure>`;
    }).join("\n");
    const summary = cases.map(({ code, name, change }) =>
      `<tr><th scope="row">${name}</th><td>${medianFor(code, "ao_ms")}</td><td>${medianFor(code, "scene_gpu_ms")}</td><td>${change}</td></tr>`
    ).join("");
    return `<article class="shell page ao-study">
      <nav class="breadcrumbs" aria-label="パンくずリスト"><a href="${link("projects/")}">Projects</a><span aria-hidden="true">›</span><span aria-current="page">SyfEngine</span></nav>
      <header class="page-title">
        <p class="ao-byline">SyfEngine · DirectX 12 · <time datetime="2026-11-29">2026年11月29日</time></p>
        <h1>SponzaのAO比較</h1>
        <p class="lead">柱の根元や鉢と床の境目に落ちる陰影は、環境遮蔽（AO）の方式を替えるとどう変わるか。自作エンジンの同じ回廊を4条件で描画し、見た目とGPU時間を比べました。</p>
      </header>
      <fieldset class="ao-viewer">
        <legend>同じ視点で完成画像を切り替える</legend>
        ${choices}
        <div class="ao-frames">${images}</div>
      </fieldset>
      <p class="ao-file"><a href="${asset("comparison.webp")}">4条件を並べた比較画像を開く</a></p>
      <section class="ao-section" aria-labelledby="cost">
        <h2 id="cost">1フレームのGPU時間</h2>
        <p>Radeon RX 7700 XT・1920 × 1080で、AOの処理時間が最も短かったのはSSAOの<strong>1.043 ms</strong>でした。CORTAOはGTAOよりAOで<strong>0.073 ms（6.0%）</strong>、シーン全体で<strong>0.072 ms</strong>短くなりました。</p>
        <table><caption>各方式を5回測定した中央値</caption>
          <thead><tr><th scope="col">方式</th><th scope="col">AO合計<br>（ms）</th><th scope="col">シーン全体<br>（ms）</th><th scope="col">明るさや色が<br>変わった画素</th></tr></thead>
          <tbody>${summary}</tbody>
        </table>
        <p class="ao-note">右端はAOなしに対し、8ビットRGBのいずれかが8階調以上変わった画素の割合です。</p>
        <p>CORTAOの内訳は深度・法線の準備0.100 ms、本体0.812 ms、フィルター0.226 ms。GTAOは本体0.871 ms、フィルター0.340 msでした。今回の5回はすべて、CORTAOがGTAOよりシーン全体でも短く、同じ回での差は0.006〜0.152 msでした。</p>
      </section>
      <section class="ao-section" aria-labelledby="contact">
        <h2 id="contact">柱と植木鉢に出る違い</h2>
        <p>左手前の柱、鉢、床が接する448 × 252画素を等倍で切り出しました。SSAOは柱際に細く、GTAOは鉢の奥まで広く陰影を作ります。CORTAOでは鉢の起伏に影が付き、石や葉に細かな粒も見えます。</p>
        <figure class="product-image"><a href="${asset("contact.webp")}"><img loading="lazy" src="${asset("contact.webp")}" width="960" height="1301" alt="4条件で同じ接地部を切り出した画像と、AOなしとのRGB絶対差を4倍にした画像"></a>
          <figcaption><span>左が完成画像の切り出し。右はRGB絶対差を4倍にして表示し、差が大きい箇所ほど明るく見えます。</span><a href="${asset("contact.webp")}">等倍で見る</a></figcaption></figure>
      </section>
      <section class="ao-section" aria-labelledby="samples">
        <h2 id="samples">5回の測定値</h2>
        <p>各回は96フレームを描画し、先頭20フレームを除いた76フレームの中央値を取りました。代表値は5つの中央値の中央値です。実行順は各回で1方式ずつずらしています。</p>
        ${runTable("ao_ms", "AO合計（ms）")}
        ${runTable("scene_gpu_ms", "シーン全体（ms）")}
        <div class="project-links"><a href="${asset("runs.csv")}" download>各回の内訳 CSV（20行）</a><a href="${asset("frames.csv")}" download>全フレーム CSV（1,520行）</a></div>
      </section>
      <section class="ao-section" aria-labelledby="setup">
        <h2 id="setup">再現条件</h2>
        <dl>
          <div><dt>実行環境</dt><dd>Windows x64、Direct3D 12、AMD Radeon RX 7700 XT、ドライバー32.0.32029.2010。時間はRelease版エディターで測定し、完成画像は同じシーンをDebug版でGPUから読み戻しました。</dd></div>
          <div><dt>シーンとカメラ</dt><dd>Sponza回廊の固定視点。位置（−10.5, 1.45, 0.55）m、垂直視野角65°、固定露出−6 EV。環境光の輝度は150 cd/m²です。</dd></div>
          <div><dt>AO設定</dt><dd>半径1.0 m、強度2.0、深度シグマ0.1 m、マルチバウンス無効。AOなしではAOパスが0件になることを確認しました。</dd></div>
          <div><dt>時間の範囲</dt><dd>GPUのタイムスタンプで同一フレームのAOパスを合計。シーン全体はシーン描画の開始から終了までのGPU時間です。エディターUIの描画と画面表示待ちは集計外です。</dd></div>
        </dl>
        <p class="ao-note">モデル © 2016 Crytek. <a href="https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/Sponza">Sponza（Khronos glTF Sample Assets）</a>。環境マップはGreg Zaal・Jarod Guest制作の <a href="https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky">Kloofendal 48d Partly Cloudy (Pure Sky)</a>。</p>
      </section>
    </article>`;
  },
};
