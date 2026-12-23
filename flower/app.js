/* flower Ta1.6Te · I–V viewer
   图的画法按小林さん的要求（和 Notion 页面相同）:
   四边封闭的框、朝内的小刻度、轴标题只写 I / V / Ic、说明文字直接写在数据旁边、只画点（跳变处才连线）。 */
(function () {
'use strict';
const D = window.FLOWER;
const NS = 'http://www.w3.org/2000/svg';
const C = { red: '#e8000b', blk: '#000000', blu: '#0050c8', grn: '#008a2e', org: '#e07b00', pur: '#8a2be2', gry: '#8a8a8a' };
const CMPCOL = [C.blk, C.red, C.blu, C.grn, C.org, C.pur];
const FONT = '"Times New Roman","Liberation Serif","Nimbus Roman No9 L","Nimbus Roman",Times,serif';
const MINUS = '\u2212';

/* ------------------------------------------------------------------ i18n */
const TXT = {
  zh: {
    home: '总览', sums: '汇总图', sumPhi: 'Ic – 电流方向 φ（35 mT）', sumPhi0: 'Ic – 电流方向 φ（0 mT）', sumPhiR: 'Ic – 电流方向 φ（35 mT ÷ 0 mT）', sumPhiB: 'Ic – 电流方向 φ（0 mT 和 35 mT）', ds_b: '0 mT 和 35 mT', zeroY: '纵轴从 0 开始', phiBLead: nos => '0 mT（蓝）和 35 mT（红）画在同一张图上。35 mT 是全部 23 个方向，0 mT 是目前测过的 ' + nos.length + ' 个方向（No.' + nos.join('、') + '）。形状的意思和其他图相同。点一下打开对应的 I–V。', s_dir0: '方向依存性 0 mT',
    ds_35: '35 mT', ds_0: '0 mT', ds_r: '35 mT ÷ 0 mT', dsT: '数据', capXY: 'Ic 与电流方向', capPol: '极坐标', capXYf: 'Ic 与电流方向 + 二重对称拟合', capPolf: '极坐标 + 二重对称拟合', fitH: '二重对称拟合',
    fitTxt: (pre, n, res, u, no8, eq) => pre + '用 a + b cos 2(φ − φ₀) 对 ' + n + ' 个点做最小二乘拟合' + (no8 ? '（不含 No.8，它的 V 电极位置不同）' : '') + '：' + eq + '。点和拟合曲线的差平均 ' + res + u + '，振幅是平均值的 ' + '%AMP%' + '。',
    phi0Lead: nos => '0 mT 下各方向的 Ic。目前测了 ' + nos.length + ' 个方向（No.' + nos.join('、') + '），每个方向正负电流各一条。画法和 35 mT 的图相同。',
    phiRLead: nos => '同一个配置、同一个电流方向的 Ic(35 mT) ÷ Ic(0 mT)。用来消掉电极之间的差别。只有 0 mT 也测过的方向（No.' + nos.join('、') + '）有这个值。点一下打开 35 mT 的 I–V。',
    noData: '这个判据下没有可以画的点。', sumRB3: 'dV/dI – 磁场（No.3，临界磁场）', sumRB7: 'dV/dI – 磁场（No.7）',
    rbLead3: '0.5 µA 附近的 dV/dI（I = 0–1 µA 的点对原始电压做直线拟合的斜率）随磁场的变化，配置 No.3。每个磁场用一次测量，和 Ic–B 的图相同。点任意一个点，打开那条 I–V 和 dV/dI 的取法图。',
    rbLead7: '0.5 µA 附近的 dV/dI 随磁场的变化，配置 No.7（0–29 mT）。点任意一个点，打开那条 I–V 和 dV/dI 的取法图。',
    rbFull: 'dV/dI 与磁场（全体）', rbLow: 'dV/dI 与磁场（低磁场部分，纵轴放大）', rbTab: '30 mT 以上的数值', rbB: '磁场', rbSrc: '用的测量', rbHc: '临界磁场',
    rbHcTxt: (rn, bn, b50, b10, b90, lo, hi) => '取最高磁场 ' + bn + ' mT 的值作为常伝導的 Rn = ' + rn + ' Ω。dV/dI 到 Rn 的一半时的磁场是 ' + b50 + ' mT（在 ' + lo + ' 和 ' + hi + ' mT 两个点之间按直线内插）。10% 和 90% 的位置是 ' + b10 + ' mT 和 ' + b90 + ' mT。注意 150 mT 以上只有 4 个点，间隔 30 mT，这几个数的不确定度是几 mT 到十几 mT。',
    rbNo: '这个配置只测到 29 mT，dV/dI 一直在 0 附近（噪声约 0.05 Ω），没有到常伝導，定不出临界磁场。',
    rbZero: '低磁场下 dV/dI 在 0 附近（−0.15 到 +0.05 Ω，单点误差约 0.05 Ω，再加上仪器的偏移约 −0.04 Ω）。105 mT 和 120 mT 开始略高于 0（0.3、0.4 Ω）。', sumB3: 'Ic – 磁场（No.3）', sumB7: 'Ic – 磁场（No.7）',
    series: '按测量系列', cfgs: '按电极配置', cmp: '对比', cmpN: n => '对比（' + n + '）',
    s_zero: '零磁场 I–V（配置确认）', s_b3: '磁场依存性 No.3', s_dir: '方向依存性 35 mT', s_b7: '磁场依存性 No.7', s_abort: '中途中止的测量',
    homeLead: '点一个电极配置，再点磁场，就直接显示那条 I–V。每张 I–V 上都标出了 Ic 的取法（立ち上がり、1 / 10 / 100 µV、最初的跳变）。只列出实际测过的数据。',
    nCurves: '条 I–V', nCfg: '个电极配置', nB: '个磁场值', range: '磁场范围',
    opp: 'I+ 和 I− 正对（180°）', notopp: 'I+ 和 I− 不正对', vnear: 'V 电极紧邻 I 电极（10°）', vfar: d => 'V 电极离 I 电极 ' + d + '°',
    variant: 'V 电极与方向依存性的 No. 不同', altH: '12/20 配置确认（V 电极不同）', altNote: (n, v) => '这是 12/20 配置确认时的接法（V ' + v + '），只有零磁场的 I–V。No.' + n + ' 的 35 mT / 0 mT 方向依存性数据在这里：', altTag: '12/20',
    posNote: '电极的角度由配線表和电流方向算出，没有和样品照片核对过（可能有旋转或镜像的差别）。',
    pol_p: '+I 正电流', pol_n: MINUS + 'I 负电流', pol_b: '± 正负一起', polT: '电流方向', back: '← 返回', toHome: '← 回到总览', zoom: '放大', zoomHint: '滚轮缩放 · 拖动平移 · 双击复原 · Esc 关闭', fR: (a, b) => 'Ic 与磁场（' + a + '–' + b + ' mT）', clickZoom: '点图可以放大。',
    ret: '显示回扫（空心点）', raw: '原始电压（不扣基线）', pin: '＋ 加入对比', pinned: '✓ 已加入对比',
    keys: '切换磁场', keys2: '切换配置',
    capFull: 'I–V 全体', capLow: '低电压部分', capOn: '立ち上がり 的取法（放大）', capTh: v => v + ' µV 的取法（放大）', capJump: '最初的跳变（放大）',
    vals: 'Ic 的数值', onset: '立ち上がり（3σ）', th: v => v + ' µV', jump: '最初的跳变', jumps: '后面的跳变', rtop: '最大电流处的 V / I',
    base: '扣掉的基线', pts: '点数', ptsv: (u, n) => '上行 ' + u + ' 点 / 全部 ' + n + ' 点', temp: '温度', date: '测量日', none: '—',
    notReached: '没达到', mag: '负电流：I 和 V 都乘了 −1 以后的值',
    how: 'Ic 是怎么取的',
    how1: '只用上行（电流从 0 增加）的点。负电流把 I、V 都乘 −1 后用同样的方法。',
    how2d: '基线：用 I < 1.5 µA 的点拟合一条直线，从电压里扣掉。',
    how2f: s => '基线：电压里有一个和电流成正比的偏移（' + s + ' µV/µA，由零磁场的 I–V 求出），加上低电流点的平均偏移，一起扣掉。',
    how3: (w, k) => '立ち上がり：用前面 ' + w + ' 个点（绿色）拟合直线；之后连续 ' + k + ' 个点都比这条直线高 3σ（最少 0.1 µV）时，取还在直线上的最后一个点。没有平的部分时（高磁场，取到的点电压已超过 1 µV）不取。',
    how4: '1 / 10 / 100 µV：扣掉基线后的电压第一次超过该值的位置，在相邻两点之间按直线内插。',
    how5: '最初的跳变：相邻两点的电压差第一次超过 20 µV（并且 ΔV/ΔI > 200 Ω）的地方，取跳变后那一点的电流。图上只有跳变处用线连起来。',
    files: '数据文件', fcsv: '这条 I–V 的 csv', fsrc: '原始文件',
    aborted: '中途中止的测量，数据不完整。',
    phiLead: '35 mT 下各方向的 Ic。0°–180° 是正电流，180°–360° 是负电流（画在 φ + 180° 的位置）。点上面的数字是 No.，带「−」的是负电流。点一下任意一个点，就打开那条 I–V 和 Ic 的取法。',
    crit: '判据', c_i100: '100 µV', c_jump: '最初的跳变', c_onset: '立ち上がり（3σ）', c_i01: '拟合线 + 0.1 µV', c_rd: 'dV/dI（0.5 µA 附近）', thRd: 'dV/dI（0.5 µA 附近）', capRd: 'dV/dI（0.5 µA 附近）的取法（原始电压）',
    howRd: 'dV/dI（0.5 µA 附近）：I = 0–1 µA 的点（青绿色）对原始电压（不扣基线）做直线拟合，取斜率。± 后面是斜率的标准误差。',
    rdNote: '注意：0.5 µA 时样品是超导的，这个斜率基本是 0，量到的主要是换线后的零点漂移和仪器的偏移（No.3 零磁场是 −0.043 Ω）。每条 I–V 在这个范围只有 3–6 个点，误差约 0.05–0.25 Ω，和各方向之间的差别同样大。', th01: '拟合线 + 0.1 µV', cap01: '拟合线 + 0.1 µV 的取法（放大）',
    how01: '拟合线 + 0.1 µV：把 立ち上がり 用的那条拟合直线延长，数据第一次比它高出 0.1 µV 的位置（相邻两点之间按直线内插）。没有 立ち上がり 的 I–V 没有这个值。',
    b3Lead: '配置 No.3（I 38→19，V 37−20）。每个磁场用一次测量：0–30 mT 用 0.25 mT 步长的扫场；35、40、50、150–240 mT 用单独的 I–V；45、60–120 mT 用 15 mT 步长的扫场（负电流）。点任意一个点，打开那条 I–V 和 1 / 10 / 100 µV 各自的取法放大图。',
    b7Lead: '配置 No.7（I 33→14，V 32−15），0–29 mT，0.25 mT 步长，正电流。点任意一个点，打开那条 I–V 和 1 / 10 / 100 µV 各自的取法放大图。',
    f0240: 'Ic 与磁场（0–240 mT）', f030: 'Ic 与磁场（0–30 mT）', f029: 'Ic 与磁场（0–29 mT）',
    cmpLead: '在任意一条 I–V 的页面点「加入对比」，这里就把它们画在一张图上（上行、扣基线后）。',
    cmpEmpty: '还没有加入任何 I–V。', clear: '清空',
    dl: '下载', all: '全部 I–V 的一览表（csv）', srs: '系列',
  },
  ja: {
    home: '一覧', sums: 'まとめの図', sumPhi: 'Ic – 電流方向 φ（35 mT）', sumPhi0: 'Ic – 電流方向 φ（0 mT）', sumPhiR: 'Ic – 電流方向 φ（35 mT ÷ 0 mT）', sumPhiB: 'Ic – 電流方向 φ（0 mT と 35 mT）', ds_b: '0 mT と 35 mT', zeroY: '縦軸を 0 から', phiBLead: nos => '0 mT（青）と 35 mT（赤）を同じ図に描いた。35 mT は 23 方向すべて、0 mT はいま測ってある ' + nos.length + ' 方向（No.' + nos.join('・') + '）。記号の形の意味はほかの図と同じ。点を押すとその I–V が開きます。', s_dir0: '方向依存性 0 mT',
    ds_35: '35 mT', ds_0: '0 mT', ds_r: '35 mT ÷ 0 mT', dsT: 'データ', capXY: 'Ic と電流方向', capPol: '極座標', capXYf: 'Ic と電流方向 + 2 回対称フィット', capPolf: '極座標 + 2 回対称フィット', fitH: '2 回対称フィット',
    fitTxt: (pre, n, res, u, no8, eq) => pre + 'a + b cos 2(φ − φ₀) を ' + n + ' 点に最小二乗で当てはめた' + (no8 ? '（No.8 は V 電極の位置が違うので除いた）' : '') + '：' + eq + '。点とフィットのずれは平均 ' + res + u + '、振幅は平均値の ' + '%AMP%' + '。',
    phi0Lead: nos => '0 mT での各方向の Ic。いま測ってあるのは ' + nos.length + ' 方向（No.' + nos.join('・') + '）で、方向ごとに正・負の電流が 1 本ずつ。図の描き方は 35 mT と同じ。',
    phiRLead: nos => '同じ配線・同じ電流の向きでの Ic(35 mT) ÷ Ic(0 mT)。電極ごとの差を消すため。0 mT も測った方向（No.' + nos.join('・') + '）だけ値がある。点を押すと 35 mT の I–V が開きます。',
    noData: 'この基準では描ける点がありません。', sumRB3: 'dV/dI – 磁場（No.3、臨界磁場）', sumRB7: 'dV/dI – 磁場（No.7）',
    rbLead3: '0.5 µA 近傍の dV/dI（I = 0〜1 µA の点の生の電圧に直線を当てはめた傾き）の磁場依存性、配線 No.3。磁場ごとに 1 つの測定を使った（Ic–B の図と同じ）。点を押すと、その I–V と dV/dI の決め方の図が開きます。',
    rbLead7: '0.5 µA 近傍の dV/dI の磁場依存性、配線 No.7（0〜29 mT）。点を押すと、その I–V と dV/dI の決め方の図が開きます。',
    rbFull: 'dV/dI と磁場（全体）', rbLow: 'dV/dI と磁場（低磁場の部分、縦軸を拡大）', rbTab: '30 mT より上の値', rbB: '磁場', rbSrc: '使った測定', rbHc: '臨界磁場',
    rbHcTxt: (rn, bn, b50, b10, b90, lo, hi) => 'いちばん高い磁場 ' + bn + ' mT の値を常伝導の Rn = ' + rn + ' Ω とした。dV/dI が Rn の半分になる磁場は ' + b50 + ' mT（' + lo + ' mT と ' + hi + ' mT の 2 点のあいだを直線で内挿）。10% と 90% の位置は ' + b10 + ' mT と ' + b90 + ' mT。150 mT より上は 4 点しかなく、間隔が 30 mT なので、これらの値の不確かさは数 mT〜十数 mT。',
    rbNo: 'この配線は 29 mT までしか測っていない。dV/dI はずっと 0 の近く（ノイズ約 0.05 Ω）で、常伝導になっていないので、臨界磁場は決められない。',
    rbZero: '低い磁場では dV/dI は 0 の近く（−0.15〜+0.05 Ω、1 点の誤差は約 0.05 Ω、測定器のずれ約 −0.04 Ω を含む）。105 mT と 120 mT で 0 より少し高くなり始める（0.3、0.4 Ω）。', sumB3: 'Ic – 磁場（No.3）', sumB7: 'Ic – 磁場（No.7）',
    series: '測定シリーズ', cfgs: '配線（No.）', cmp: '比較', cmpN: n => '比較（' + n + '）',
    s_zero: 'ゼロ磁場 I–V（配線の確認）', s_b3: '磁場依存性 No.3', s_dir: '方向依存性 35 mT', s_b7: '磁場依存性 No.7', s_abort: '途中で止めた測定',
    homeLead: '配線を選んで磁場を押すと、その I–V がすぐに出ます。どの I–V にも Ic の決め方（立ち上がり、1 / 10 / 100 µV、最初のジャンプ）を描いてあります。測定したデータだけを並べています。',
    nCurves: '本の I–V', nCfg: '種類の配線', nB: '個の磁場', range: '磁場の範囲',
    opp: 'I+ と I− が正対（180°）', notopp: 'I+ と I− は正対でない', vnear: 'V 電極は I 電極のとなり（10°）', vfar: d => 'V 電極は I 電極から ' + d + '°',
    variant: 'V 電極が方向依存性の No. と違う', altH: '12/20 配線の確認（V 電極が違う）', altNote: (n, v) => 'これは 12/20 の配線確認のときのつなぎ方（V ' + v + '）で、ゼロ磁場の I–V だけ。No.' + n + ' の 35 mT / 0 mT 方向依存性のデータはこちら：', altTag: '12/20',
    posNote: '電極の角度は、配線表と電流方向から計算した。試料の写真とは照合していない（回転や鏡像の違いがありうる）。',
    pol_p: '+I 正電流', pol_n: MINUS + 'I 負電流', pol_b: '± 正・負の両方', polT: '電流の向き', back: '← 戻る', toHome: '← 一覧に戻る', zoom: '拡大', zoomHint: 'ホイールで拡大・縮小 · ドラッグで移動 · ダブルクリックで元に戻す · Esc で閉じる', fR: (a, b) => 'Ic と磁場（' + a + '〜' + b + ' mT）', clickZoom: '図を押すと拡大できます。',
    ret: '下りの点も表示（白抜き）', raw: '生の電圧（ベースラインを引かない）', pin: '＋ 比較に追加', pinned: '✓ 比較に追加済み',
    keys: '磁場を切りかえ', keys2: '配線を切りかえ',
    capFull: 'I–V 全体', capLow: '低電圧の部分', capOn: '立ち上がりの決め方（拡大）', capTh: v => v + ' µV の決め方（拡大）', capJump: '最初のジャンプ（拡大）',
    vals: 'Ic の値', onset: '立ち上がり（3σ）', th: v => v + ' µV', jump: '最初のジャンプ', jumps: 'その後のジャンプ', rtop: '最大電流での V / I',
    base: '引いたベースライン', pts: '点数', ptsv: (u, n) => '上り ' + u + ' 点 / 全部 ' + n + ' 点', temp: '温度', date: '測定日', none: '—',
    notReached: '届かない', mag: '負電流：I と V の両方に −1 を掛けた値',
    how: 'Ic の決め方',
    how1: '上り（電流を 0 から上げる）の点だけを使う。負電流は I と V に −1 を掛けて、同じ方法で求める。',
    how2d: 'ベースライン：I < 1.5 µA の点に直線を当てはめて、電圧から引く。',
    how2f: s => 'ベースライン：電圧には電流に比例するずれがある（' + s + ' µV/µA、ゼロ磁場の I–V から求めた）。低電流の点の平均のずれと合わせて引く。',
    how3: (w, k) => '立ち上がり：手前の ' + w + ' 点（緑）に直線を当てはめる。その後の ' + k + ' 点が続けて直線より 3σ（最低 0.1 µV）以上高くなったとき、直線上にある最後の点の電流をとる。平らな部分がないとき（高い磁場。とった点の電圧がすでに 1 µV を超える）はとらない。',
    how4: '1 / 10 / 100 µV：ベースラインを引いた電圧がその値を初めて超える位置。となりの 2 点のあいだを直線で内挿する。',
    how5: '最初のジャンプ：となりの点との電圧差が初めて 20 µV を超える（かつ ΔV/ΔI > 200 Ω）ところ。ジャンプした後の点の電流をとる。図ではジャンプのところだけ線でつないだ。',
    files: 'データファイル', fcsv: 'この I–V の csv', fsrc: '元のファイル',
    aborted: '途中で止めた測定で、データは不完全。',
    phiLead: '35 mT での各方向の Ic。0°〜180° は正電流、180°〜360° は負電流（φ + 180° の位置に置いた）。点の上の数字は No.、「−」は負電流。点を押すと、その I–V と Ic の決め方が開きます。',
    crit: '基準', c_i100: '100 µV', c_jump: '最初のジャンプ', c_onset: '立ち上がり（3σ）', c_i01: '直線 + 0.1 µV', c_rd: 'dV/dI（0.5 µA 近傍）', thRd: 'dV/dI（0.5 µA 近傍）', capRd: 'dV/dI（0.5 µA 近傍）の決め方（生の電圧）',
    howRd: 'dV/dI（0.5 µA 近傍）：I = 0〜1 µA の点（青緑）の生の電圧（ベースラインを引かない）に直線を当てはめ、その傾きをとる。± のあとは傾きの標準誤差。',
    rdNote: '注意：0.5 µA では試料は超伝導なので、この傾きはほぼ 0 で、測っているのはおもに配線を替えた後のゼロ点のずれと測定器のずれ（No.3 のゼロ磁場で −0.043 Ω）。この範囲には I–V 1 本あたり 3〜6 点しかなく、誤差は約 0.05〜0.25 Ω で、方向ごとの差と同じくらい。', th01: '直線 + 0.1 µV', cap01: '直線 + 0.1 µV の決め方（拡大）',
    how01: '直線 + 0.1 µV：立ち上がりで当てはめた直線を延長し、データがそれより初めて 0.1 µV 高くなる位置（となりの 2 点のあいだを直線で内挿）。立ち上がりがとれない I–V にはこの値がない。',
    b3Lead: '配線 No.3（I 38→19、V 37−20）。磁場ごとに 1 つの測定を使った：0〜30 mT は 0.25 mT 刻み、35・40・50・150〜240 mT は個別の I–V、45・60〜120 mT は 15 mT 刻み（負電流）。点を押すと、その I–V と 1 / 10 / 100 µV の決め方の拡大図が開きます。',
    b7Lead: '配線 No.7（I 33→14、V 32−15）、0〜29 mT、0.25 mT 刻み、正電流。点を押すと、その I–V と 1 / 10 / 100 µV の決め方の拡大図が開きます。',
    f0240: 'Ic と磁場（0〜240 mT）', f030: 'Ic と磁場（0〜30 mT）', f029: 'Ic と磁場（0〜29 mT）',
    cmpLead: 'I–V のページで「比較に追加」を押すと、ここで 1 枚の図に重ねて描きます（上り、ベースラインを引いた後）。',
    cmpEmpty: 'まだ I–V が追加されていません。', clear: '全部消す',
    dl: 'ダウンロード', all: '全部の I–V の一覧表（csv）', srs: 'シリーズ',
  }
};
let lang = 'zh';
try { const l = localStorage.getItem('flower_lang'); if (l === 'ja' || l === 'zh') lang = l; } catch (e) {}
const t = (k, ...a) => { const v = TXT[lang][k]; return typeof v === 'function' ? v(...a) : v; };

const SERIES = [
  { id: 'zero', runs: ['cfg0'] }, { id: 'b3', runs: ['step15', 'single', 'step1', 'fine'] },
  { id: 'dir', runs: ['dir35'] }, { id: 'dir0', runs: ['dir0'] }, { id: 'b7', runs: ['fine7'] }];

/* ------------------------------------------------------------------ data index */
const cfgBy = {}; D.cfgs.forEach(c => { cfgBy[c.id] = c; });
const runBy = {}; D.runs.forEach((r, i) => { runBy[r.id] = r; r.ord = i; });
const ENT = {}, byCfg = {}, byRun = {};
D.curves.forEach(c => {
  const key = c.cfg + '/' + c.run + '/' + c.B;
  let e = ENT[key];
  if (!e) {
    e = ENT[key] = { key, cfg: c.cfg, run: c.run, B: c.B };
    ((byCfg[c.cfg] = byCfg[c.cfg] || {})[c.run] = byCfg[c.cfg][c.run] || []).push(e);
    (byRun[c.run] = byRun[c.run] || []).push(e);
  }
  e[c.pol > 0 ? 'p' : 'n'] = c;
});
Object.values(byCfg).forEach(o => Object.values(o).forEach(a => a.sort((x, y) => x.B - y.B)));
const cfgOrd = {}; D.cfgs.forEach((c, i) => { cfgOrd[c.id] = i; });
Object.values(byRun).forEach(a => a.sort((x, y) => (cfgOrd[x.cfg] - cfgOrd[y.cfg]) || (x.B - y.B)));
const href = (e, pol) => '#/iv/' + e.key + '/' + (pol || (e.p ? 'p' : 'n'));
const pinKey = c => c.cfg + '/' + c.run + '/' + c.B + '/' + (c.pol > 0 ? 'p' : 'n');
const cmpHref = () => '#/cmp/' + pins.map(k => k.replace(/\//g, '~')).join(',');
const hrefCurve = c => '#/iv/' + c.cfg + '/' + c.run + '/' + c.B + '/' + (c.pol > 0 ? 'p' : 'n');
function firstEntry(cfgId) {
  const o = byCfg[cfgId];
  const rs = Object.keys(o).sort((a, b) => runBy[a].ord - runBy[b].ord);
  return o[rs[0]][0];
}
/* 同一个 No. 里，V 电极和方向依存性不同、只在 12/20 配置确认时用过的接法 */
const isAlt = g => g.variant && !byCfg[g.id].dir35 && !byCfg[g.id].dir0;
const mainOf = g => D.cfgs.find(x => x.no === g.no && x !== g && !isAlt(x));
const fmtB = B => String(+B.toFixed(2));
const cfgName = g => 'No.' + g.no;
const opts = { ret: false, raw: false, zero: false };
let pins = [];
try { const p = JSON.parse(localStorage.getItem('flower_pins') || '[]'); if (Array.isArray(p)) pins = p.filter(k => typeof k === 'string'); } catch (e) {}

/* ------------------------------------------------------------------ small DOM helpers */
function h(tag, attrs, ...kids) {
  const e = document.createElement(tag);
  if (attrs) for (const k in attrs) {
    if (k === 'class') e.className = attrs[k];
    else if (k === 'html') e.innerHTML = attrs[k];
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), attrs[k]);
    else if (attrs[k] !== null && attrs[k] !== undefined && attrs[k] !== false) e.setAttribute(k, attrs[k]);
  }
  kids.flat().forEach(k => { if (k !== null && k !== undefined && k !== false) e.append(k.nodeType ? k : document.createTextNode(k)); });
  return e;
}
function s(tag, attrs, parent) {
  const e = document.createElementNS(NS, tag);
  if (attrs) for (const k in attrs) if (attrs[k] !== null && attrs[k] !== undefined) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}

/* ------------------------------------------------------------------ text */
const CW = { ' ': .25, '.': .25, ',': .25, ':': .28, '°': .4, '+': .56, [MINUS]: .56, '=': .56, 'µ': .55, 'm': .78, 'V': .72, 'A': .72, 'T': .61, 'N': .72, 'I': .36, 'σ': .52, 'j': .28, 'i': .28, 't': .28, 'f': .33, 'l': .28, '(': .33, ')': .33, '–': .5 };
function textW(segs, fs) {
  let w = 0;
  (typeof segs === 'string' ? [segs] : segs).forEach(g => {
    const str = typeof g === 'string' ? g : g.t, k = (typeof g === 'object' && g.sub) ? 0.72 : 1;
    for (const ch of str) w += (CW[ch] !== undefined ? CW[ch] : 0.5) * fs * k;
  });
  return w;
}
function rich(parent, x, y, segs, fs, attrs) {
  const tx = s('text', Object.assign({ x, y, 'font-size': fs }, attrs || {}), parent);
  let pend = 0;
  (typeof segs === 'string' ? [segs] : segs).forEach(g => {
    const o = typeof g === 'string' ? { t: g } : g;
    const ts = s('tspan', null, tx);
    ts.textContent = o.t;
    if (o.i) ts.setAttribute('font-style', 'italic');
    let dy = -pend; pend = 0;
    if (o.sub) { dy += fs * 0.2; pend = fs * 0.2; ts.setAttribute('font-size', fs * 0.72); }
    if (dy) ts.setAttribute('dy', dy);
  });
  return tx;
}
const LBL = {
  I: [{ t: 'I', i: 1 }, ' (µA)'], V: [{ t: 'V', i: 1 }, ' (µV)'], Ic: [{ t: 'I', i: 1 }, { t: 'c', sub: 1 }, ' (µA)'],
  B: [{ t: 'B', i: 1 }, ' (mT)'], phi: [{ t: 'φ', i: 1 }, ' (deg)'],
  mI: [MINUS, { t: 'I', i: 1 }, ' (µA)'], mV: [MINUS, { t: 'V', i: 1 }, ' (µV)'],
  ratio: [{ t: 'I', i: 1 }, { t: 'c', sub: 1 }, '(35 mT) / ', { t: 'I', i: 1 }, { t: 'c', sub: 1 }, '(0 mT)'],
  rd: [{ t: 'dV', i: 1 }, '/', { t: 'dI', i: 1 }, ' (Ω)'],
};

/* ------------------------------------------------------------------ figure frame (小林さん式) */
let figSeq = 0;
function tickFmt(step) { const d = step >= 1 ? 0 : (step >= 0.1 ? 1 : 2); return v => (Math.abs(v) < 1e-9 ? '0' : (v < 0 ? MINUS : '') + Math.abs(v).toFixed(d)); }
function niceStep(range, n) {
  const tgt = range / (n || 6), e = Math.pow(10, Math.floor(Math.log10(tgt))), f = tgt / e;
  return (f < 1.5 ? 1 : f < 3.5 ? 2 : f < 7.5 ? 5 : 10) * e;
}
const minorOf = st => { const m = st / Math.pow(10, Math.floor(Math.log10(st) + 1e-9)); return Math.abs(m - 5) < 1e-6 ? st / 5 : st / 2; };

function Fig(o) {
  const W = o.W || 720, H = o.H || 580;
  const m = Object.assign({ l: 0.17, r: 0.955, t: 0.955, b: 0.185 }, o.m || {});
  const [xa, xb] = o.xr, [ya, yb] = o.yr;
  const TL = 34, AL = 41;
  const xs = o.xs || [niceStep(xb - xa), minorOf(niceStep(xb - xa))], ys = o.ys || [niceStep(yb - ya), minorOf(niceStep(yb - ya))];
  const fx = tickFmt(xs[0]), fy = tickFmt(ys[0]);
  let lw = 0; for (let n = Math.ceil(ya / ys[0] - 1e-6); n <= Math.floor(yb / ys[0] + 1e-6); n++) lw = Math.max(lw, textW(fy(n * ys[0]), TL));
  const ylx = o.ylx || 38;
  const x0 = Math.max(W * m.l, ylx + 22 + lw + 16), x1 = W * m.r, y0 = H * (1 - m.b), y1 = H * (1 - m.t);
  const X = v => x0 + (v - xa) / (xb - xa) * (x1 - x0), Y = v => y0 - (v - ya) / (yb - ya) * (y0 - y1);
  const id = 'fg' + (++figSeq);
  const svg = s('svg', { xmlns: NS, viewBox: '0 0 ' + W + ' ' + H, width: W, height: H, 'font-family': FONT });
  s('rect', { x: 0, y: 0, width: W, height: H, fill: '#fff' }, svg);
  const cp = s('clipPath', { id }, s('defs', null, svg));
  s('rect', { x: x0, y: y1, width: x1 - x0, height: y0 - y1 }, cp);
  const g = s('g', { 'clip-path': 'url(#' + id + ')' }, svg);
  const ax = s('g', { stroke: '#000', fill: 'none' }, svg);
  const lab = s('g', { fill: '#000' }, svg);
  function ticks(a, b, st, len, wdt, horiz, labels) {
    const n0 = Math.ceil(a / st - 1e-6), n1 = Math.floor(b / st + 1e-6);
    for (let n = n0; n <= n1; n++) {
      const v = n * st;
      if (!labels && Math.abs(v / (horiz ? xs[0] : ys[0]) - Math.round(v / (horiz ? xs[0] : ys[0]))) < 1e-6) continue;
      if (horiz) {
        const px = X(v);
        s('line', { x1: px, x2: px, y1: y0, y2: y0 - len, 'stroke-width': wdt }, ax);
        s('line', { x1: px, x2: px, y1: y1, y2: y1 + len, 'stroke-width': wdt }, ax);
        if (labels) { const tx = s('text', { x: px, y: y0 + 13 + TL * 0.74, 'font-size': TL, 'text-anchor': 'middle' }, lab); tx.textContent = fx(v); }
      } else {
        const py = Y(v);
        s('line', { y1: py, y2: py, x1: x0, x2: x0 + len, 'stroke-width': wdt }, ax);
        s('line', { y1: py, y2: py, x1: x1, x2: x1 - len, 'stroke-width': wdt }, ax);
        if (labels) { const tx = s('text', { x: x0 - 12, y: py + TL * 0.33, 'font-size': TL, 'text-anchor': 'end' }, lab); tx.textContent = fy(v); }
      }
    }
  }
  ticks(xa, xb, xs[0], 11, 2.2, true, true); ticks(xa, xb, xs[1], 6.2, 1.8, true, false);
  ticks(ya, yb, ys[0], 11, 2.2, false, true); ticks(ya, yb, ys[1], 6.2, 1.8, false, false);
  const top = s('g', null, svg);
  s('rect', { x: x0, y: y1, width: x1 - x0, height: y0 - y1, fill: 'none', stroke: '#000', 'stroke-width': 2.5 }, svg);
  if (o.xl) rich(lab, (x0 + x1) / 2, H - 16, o.xl, AL, { 'text-anchor': 'middle' });
  if (o.yl) { const cy = (y0 + y1) / 2, cx = ylx; rich(lab, cx, cy, o.yl, AL, { 'text-anchor': 'middle', transform: 'rotate(-90 ' + cx + ' ' + cy + ')' }); }
  const F = { svg, g, top, X, Y, x0, x1, y0, y1, W, H, xa, xb, ya, yb, boxes: [], soft: [], pts: [] };
  F.inX = v => v >= Math.min(xa, xb) - 1e-9 && v <= Math.max(xa, xb) + 1e-9;
  F.inY = v => v >= Math.min(ya, yb) - 1e-9 && v <= Math.max(ya, yb) + 1e-9;
  return F;
}
/* 数据点 */
function dots(F, xs, ys, o) {
  o = o || {}; const r = o.r || 3.1, grp = s('g', o.open ? { fill: '#fff', stroke: o.color || C.blk, 'stroke-width': 1.3 } : { fill: o.color || C.blk }, F.g);
  for (let i = 0; i < xs.length; i++) {
    if (!F.inX(xs[i]) || !F.inY(ys[i])) continue;
    const px = F.X(xs[i]), py = F.Y(ys[i]);
    s('circle', { cx: px.toFixed(1), cy: py.toFixed(1), r }, grp);
    F.pts.push([px, py]);
  }
}
function seg(F, xa, ya, xb, yb, o) {
  const ax = F.X(xa), ay = F.Y(Math.max(Math.min(ya, Math.max(F.ya, F.yb)), Math.min(F.ya, F.yb))), bx = F.X(xb), by = F.Y(Math.max(Math.min(yb, Math.max(F.ya, F.yb)), Math.min(F.ya, F.yb)));
  const n = Math.ceil(Math.hypot(bx - ax, by - ay) / 14);
  if (F.inX(xa) && F.inX(xb)) for (let i = 1; i < n; i++) F.pts.push([ax + (bx - ax) * i / n, ay + (by - ay) * i / n]);
  return s('line', Object.assign({ x1: F.X(xa), y1: F.Y(ya), x2: F.X(xb), y2: F.Y(yb), stroke: C.blk, 'stroke-width': 1.6 }, o || {}), F.g);
}
function ring(F, x, y, color, r) {
  if (!F.inX(x) || !F.inY(y)) return null;
  const px = F.X(x), py = F.Y(y);
  s('circle', { cx: px, cy: py, r: r || 9, fill: 'none', stroke: color, 'stroke-width': 2.6 }, F.top);
  F.boxes.push([px - 10, py - 10, px + 10, py + 10]);
  return [px, py];
}
/* 把文字放在数据旁边的空处 */
function put(F, segs, fs, color, cands) {
  const w = textW(segs, fs), up = fs * 0.72, dn = fs * 0.22;
  let best = null, bp = 1e18;
  cands.forEach((c, i) => {
    const bx = c.a === 'end' ? c.x - w : c.a === 'middle' ? c.x - w / 2 : c.x;
    const b = [bx - 3, c.y - up - 3, bx + w + 3, c.y + dn + 3];
    let p = i * 0.02;
    if (b[0] < F.x0 + 5 || b[2] > F.x1 - 5 || b[1] < F.y1 + 5 || b[3] > F.y0 - 5) p += 5000;
    F.boxes.forEach(q => { if (b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1]) p += 2000; });
    F.soft.forEach(q => { if (b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1]) p += 40; });
    let np_ = 0; for (const pt of F.pts) if (pt[0] > b[0] - 3 && pt[0] < b[2] + 3 && pt[1] > b[1] - 3 && pt[1] < b[3] + 3) np_++;
    p += Math.min(np_, 30) * 30;
    if (p < bp) { bp = p; best = { c, b }; }
  });
  if (!best) return;
  rich(F.top, best.c.x, best.c.y, segs, fs, { fill: color, 'text-anchor': best.c.a || 'start' });
  F.boxes.push(best.b);
}
const around = (px, py, s_) => {
  const U = [-12, -46, -80, -114], L = [30, 62, 94, 126], out = [];
  const e = (dx, y, a) => ({ x: px + dx, y: py + y, a });
  const first = s_ < 0 ? [e(13, L[0], 'start'), e(-13, U[0], 'end')] : [e(-13, U[0], 'end'), e(13, L[0], 'start')];
  out.push(...first, e(13, U[0], 'start'), e(-13, L[0], 'end'));
  for (let k = 1; k < 4; k++) {
    if (s_ < 0) out.push(e(13, L[k], 'start'), e(-13, U[k], 'end')); else out.push(e(-13, U[k], 'end'), e(13, L[k], 'start'));
    out.push(e(13, U[k], 'start'), e(-13, L[k], 'end'));
  }
  out.push(e(0, -18, 'middle'), e(0, 38, 'middle'));
  return out;
};
function hline(F, yfun, color, label, fs) {
  /* 阈值线（虚线）；raw 模式下稍微倾斜 */
  const ya = yfun(F.xa), yb = yfun(F.xb);
  s('line', { x1: F.X(F.xa), y1: F.Y(ya), x2: F.X(F.xb), y2: F.Y(yb), stroke: color, 'stroke-width': 1.6, 'stroke-dasharray': '9 6' }, F.g);
  return () => {
    if (!label) return;
    const c = [];
    [0.985, 0.015, 0.5, 0.75, 0.25, 0.62, 0.38, 0.87, 0.13].forEach(f => {
      const x = F.xa + f * (F.xb - F.xa), px = F.X(x), py = F.Y(yfun(x));
      const a = f > 0.9 ? 'end' : f < 0.1 ? 'start' : 'middle';
      c.push({ x: px, y: py - 13, a }); c.push({ x: px, y: py + fs * 0.72 + 13, a });
    });
    put(F, label, fs, color, c);
  };
}

/* ------------------------------------------------------------------ I–V 图 */
function branchData(c) {
  const an = c.an, n = c.I.length, Vd = new Array(n);
  for (let i = 0; i < n; i++) Vd[i] = opts.raw ? c.V[i] : c.V[i] - an.off - an.slope * c.I[i];
  const base = I => (opts.raw ? an.off + an.slope * I : 0);
  return { c, an, I: c.I, Vd, base, nu: c.nu };
}
function ivRanges(brs, both) {
  let Im = 0, Vm = 0;
  brs.forEach(b => { const n = opts.ret ? b.I.length : b.nu; for (let i = 0; i < n; i++) { if (b.I[i] > Im) Im = b.I[i]; if (b.Vd[i] > Vm) Vm = b.Vd[i]; } });
  let xm, xs;
  if (both) { xm = Im <= 5 ? Math.ceil(Im) : Math.ceil(Im / 5 - 0.02) * 5; xs = Im <= 5 ? [1, 0.5] : [5, 1]; }
  else if (Im <= 5.2) { xm = Math.max(1, Math.ceil(Im - 0.05)); xs = [1, 0.5]; }
  else if (Im <= 16.2) { xm = Math.ceil(Im / 2 - 0.05) * 2; xs = [2, 1]; }
  else { xm = Math.ceil(Im / 5 - 0.02) * 5; xs = [5, 1]; }
  Vm = Math.max(Vm, 5);
  let st = niceStep(both ? 2 * Vm : Vm, both ? 6 : 6.5), ym = Math.ceil(Vm / st - 0.02) * st;
  return { xm, xs, ym, ys: [st, minorOf(st)] };
}
function drawIV(kind, brs, both, mark) {
  /* brs: [{c}]，both=true 时正负不翻转画在一起 */
  const bd = brs.map(branchData);
  const R = ivRanges(bd, both);
  const neg1 = !both && bd[0].c.pol < 0;
  let F;
  if (kind === 'full') {
    F = Fig({ xr: both ? [-R.xm, R.xm] : [0, R.xm], yr: both ? [-R.ym, R.ym] : [0, R.ym], xs: R.xs, ys: R.ys, xl: neg1 ? LBL.mI : LBL.I, yl: neg1 ? LBL.mV : LBL.V });
  } else if (kind === 'low') {
    F = Fig({ xr: both ? [-R.xm, R.xm] : [0, R.xm], yr: both ? [-15, 15] : [-1, 14], xs: R.xs, ys: both ? [5, 1] : [2, 1], xl: neg1 ? LBL.mI : LBL.I, yl: neg1 ? LBL.mV : LBL.V });
  } else {
    const b = bd[0], on = b.an.onset, yc = on.c0 + on.c1 * on.I + b.base(on.I);
    const xa = Math.max(0, Math.floor((on.x0 - 0.15) * 2) / 2), xb = Math.ceil((on.I + 0.95) * 2) / 2;
    const lo = yc - Math.max(0.6, 2.5 * on.thr), hi = yc + Math.max(1.4, 6 * on.thr);
    const st = niceStep(hi - lo, 5), ya = Math.floor(lo / st) * st, yb = Math.ceil(hi / st) * st;
    const xst = (xb - xa) <= 2.6 ? [0.5, 0.1] : [1, 0.5];
    F = Fig({ xr: [xa, xb], yr: [ya, yb], xs: xst, ys: [st, minorOf(st)], xl: neg1 ? LBL.mI : LBL.I, yl: neg1 ? LBL.mV : LBL.V });
  }
  const later = [];
  bd.forEach(b => {
    const sg = both ? b.c.pol : 1, an = b.an, I = b.I, Vd = b.Vd, nu = b.nu;
    const xs = I.map(v => sg * v), ys = Vd.map(v => sg * v);
    /* 跳变处连线 */
    an.jumps.forEach(j => { const k = j[2]; seg(F, xs[k], ys[k], xs[k + 1], ys[k + 1]); });
    if (opts.ret && I.length > nu) dots(F, xs.slice(nu), ys.slice(nu), { open: true, color: C.gry });
    if (kind === 'onset') {
      const on = an.onset, j = on.j, w = D.params.nwin;
      const idx = [...Array(nu).keys()];
      dots(F, idx.filter(i => i < j - w || i >= j).map(i => xs[i]), idx.filter(i => i < j - w || i >= j).map(i => ys[i]), { r: 4.2 });
      dots(F, idx.filter(i => i >= j - w && i < j).map(i => xs[i]), idx.filter(i => i >= j - w && i < j).map(i => ys[i]), { r: 4.2, color: C.grn });
      const fit = x => on.c0 + on.c1 * x + b.base(x);
      s('line', { x1: F.X(on.x0), y1: F.Y(fit(on.x0)), x2: F.X(on.x1), y2: F.Y(fit(on.x1)), stroke: C.grn, 'stroke-width': 2.2 }, F.g);
      s('line', { x1: F.X(on.x1), y1: F.Y(fit(on.x1)), x2: F.X(F.xb), y2: F.Y(fit(F.xb)), stroke: C.grn, 'stroke-width': 1.6, 'stroke-dasharray': '4 5' }, F.g);
      s('line', { x1: F.X(on.x0), y1: F.Y(fit(on.x0) + on.thr), x2: F.X(F.xb), y2: F.Y(fit(F.xb) + on.thr), stroke: C.gry, 'stroke-width': 1.6, 'stroke-dasharray': '9 6' }, F.g);
      for (let i = j; i < j + D.params.nkeep && i < nu; i++) if (F.inX(xs[i]) && F.inY(ys[i])) s('circle', { cx: F.X(xs[i]), cy: F.Y(ys[i]), r: 8.5, fill: 'none', stroke: C.gry, 'stroke-width': 1.8 }, F.top);
      const p = ring(F, xs[j - 1], ys[j - 1], C.grn, 11);
      later.push(() => {
        if (p) put(F, 'onset ' + on.I.toFixed(2) + ' µA', 30, C.grn, [{ x: p[0], y: p[1] + 48, a: 'middle' }, { x: p[0] - 16, y: p[1] + 44, a: 'end' }, { x: p[0] + 16, y: p[1] + 44, a: 'start' }, { x: p[0], y: p[1] - 22, a: 'middle' }, { x: p[0] - 16, y: p[1] - 18, a: 'end' }]);
        const xm = (on.x0 + on.x1) / 2, xr = Math.min(F.xb, on.I + 0.7);
        put(F, 'fit', 28, C.grn, [{ x: F.X(xm), y: F.Y(fit(xm)) + 40, a: 'middle' }, { x: F.X(xm), y: F.Y(fit(xm)) - 20, a: 'middle' }, { x: F.X(on.x0) + 30, y: F.Y(fit(on.x0)) + 40, a: 'middle' }]);
        const tl = on.thr > 0.1 + 1e-9 ? '3σ' : '0.1 µV';
        put(F, tl, 28, C.gry, [{ x: F.X(on.x0) + 8, y: F.Y(fit(on.x0) + on.thr) - 10, a: 'start' }, { x: F.X(xm), y: F.Y(fit(xm) + on.thr) - 10, a: 'middle' }, { x: F.X(xr), y: F.Y(fit(xr) + on.thr) - 10, a: 'middle' }, { x: F.x1 - 8, y: F.Y(fit(F.xb) + on.thr) - 10, a: 'end' }]);
      });
      return;
    }
    dots(F, xs.slice(0, nu), ys.slice(0, nu));
    if (!mark) return;
    const lvl = (v, I_) => sg * (v + b.base(I_));
    if (kind === 'full') {
      if (an.i100 !== null) {
        const p = ring(F, sg * an.i100, lvl(100, an.i100), C.red);
        if (p) later.push(() => put(F, (sg < 0 ? MINUS : '') + an.i100.toFixed(2) + ' µA', 28, C.red, around(p[0], p[1], sg)));
      }
      if (an.jumps.length) {
        const j = an.jumps[0], k = j[2] + 1, p = ring(F, xs[k], ys[k], C.org);
        if (p) later.push(() => put(F, 'jump ' + (sg < 0 ? MINUS : '') + j[0].toFixed(2) + ' µA', 28, C.org, around(p[0], p[1], sg)));
      }
    } else {
      [[1, 'i1', C.blu], [10, 'i10', C.blk]].forEach(q => {
        if (an[q[1]] === null) return;
        const p = ring(F, sg * an[q[1]], lvl(q[0], an[q[1]]), q[2]);
        if (p) later.push(() => put(F, (sg < 0 ? MINUS : '') + an[q[1]].toFixed(2) + ' µA', 28, q[2], around(p[0], p[1], sg)));
      });
      if (an.onset) {
        const j = an.onset.j - 1, p = ring(F, xs[j], ys[j], C.grn, 8);
        if (p) later.push(() => {
          const up = [-18, -50, -82, -114].flatMap(d => [{ x: p[0], y: p[1] + d, a: 'middle' }, { x: p[0] - 12, y: p[1] + d + 2, a: 'end' }, { x: p[0] + 12, y: p[1] + d + 2, a: 'start' }]);
          const dn = [38, 70, 102].flatMap(d => [{ x: p[0], y: p[1] + d, a: 'middle' }, { x: p[0] + 12, y: p[1] + d - 2, a: 'start' }, { x: p[0] - 12, y: p[1] + d - 2, a: 'end' }]);
          put(F, 'onset', 28, C.grn, sg > 0 ? up.concat(dn) : dn.concat(up));
        });
      }
    }
  });
  /* 阈值线 */
  const lines = [];
  if (mark && kind !== 'onset') {
    const sgs = both ? bd.map(b => b.c.pol) : [1];
    sgs.forEach((sg, i) => {
      const b = bd[both ? i : 0];
      (kind === 'full' ? [100] : [1, 10]).forEach(v => {
        if (kind === 'full' && v > R.ym) return;
        const col = '#777';
        lines.push(hline(F, x => sg * (v + b.base(Math.abs(x))), col, i === 0 ? v + ' µV' : null, 27));
        const py = F.Y(sg * v); F.soft.push([F.x0, py - 3, F.x1, py + 3]);
      });
    });
  }
  later.forEach(f => f());
  lines.forEach(f => f());
  return F.svg;
}

/* ------------------------------------------------------------------ 判据的放大图 */
function drawClose(c, what) {
  /* what: 1 | 10 | 100（阈值）或 'jump'。画出交点前后的点、内插的直线和取到的电流。 */
  const b = branchData(c), an = b.an, I = b.I, Vd = b.Vd, nu = b.nu, neg = c.pol < 0;
  let j, Ic, col, L = null;
  if (what === 'jump') { j = an.jumps[0][2] + 1; Ic = I[j]; col = C.org; }
  else {
    Ic = an['i' + what]; col = what === 1 ? C.blu : what === 10 ? C.blk : C.red;
    for (j = 1; j < nu; j++) if (c.V[j] - an.off - an.slope * I[j] > what) break;
    L = x => what + b.base(x);
  }
  const dI = Math.abs(I[j] - I[j - 1]), half = Math.max(0.42, 3.2 * dI);
  const xa = Math.max(0, Math.floor((Ic - half) * 10 + 1e-6) / 10), xb = Math.ceil((Ic + half) * 10 - 1e-6) / 10;
  const y1 = Vd[j - 1], y2 = Vd[j];
  let ylo, yhi;
  if (what === 'jump') { ylo = y1 - 0.18 * (y2 - y1); yhi = y2 + 0.18 * (y2 - y1); }
  else { ylo = Math.min(y1, L(Ic) - 0.7 * what); yhi = Math.max(y2, L(Ic) + 0.8 * what); const p = 0.08 * (yhi - ylo); ylo -= p; yhi += p; }
  const st = niceStep(yhi - ylo, 5), ya = Math.floor(ylo / st + 1e-6) * st, yb = Math.ceil(yhi / st - 1e-6) * st;
  const xst = niceStep(xb - xa, 5);
  const F = Fig({ xr: [xa, xb], yr: [ya, yb], xs: [xst, minorOf(xst)], ys: [st, minorOf(st)], xl: neg ? LBL.mI : LBL.I, yl: neg ? LBL.mV : LBL.V });
  an.jumps.forEach(q => { const k = q[2]; if (F.inX(I[k]) || F.inX(I[k + 1])) seg(F, I[k], Vd[k], I[k + 1], Vd[k + 1]); });
  if (opts.ret && I.length > nu) dots(F, I.slice(nu), Vd.slice(nu), { open: true, color: C.gry, r: 4.2 });
  const idx = [...Array(nu).keys()].filter(i => i !== j && i !== j - 1);
  dots(F, idx.map(i => I[i]), idx.map(i => Vd[i]), { r: 4.2 });
  /* 交点前后的两个点和它们之间的直线 */
  s('line', { x1: F.X(I[j - 1]), y1: F.Y(y1), x2: F.X(I[j]), y2: F.Y(y2), stroke: col, 'stroke-width': 2.4 }, F.g);
  dots(F, [I[j - 1], I[j]], [y1, y2], { r: 5.4, color: col });
  const vline = (x, y) => { s('line', { x1: F.X(x), y1: F.Y(y), x2: F.X(x), y2: F.y0, stroke: col, 'stroke-width': 1.8, 'stroke-dasharray': '4 5' }, F.g); const n = Math.ceil((F.y0 - F.Y(y)) / 14); for (let i = 1; i < n; i++) F.pts.push([F.X(x), F.Y(y) + (F.y0 - F.Y(y)) * i / n]); };
  if (what === 'jump') {
    const p = ring(F, I[j], y2, col, 11);
    vline(I[j], y2);
    if (p) put(F, 'jump ' + I[j].toFixed(2) + ' µA', 30, col, around(p[0], p[1], 1));
    const mx = F.X((I[j - 1] + I[j]) / 2), my = F.Y((y1 + y2) / 2);
    put(F, 'ΔV = ' + an.jumps[0][1].toFixed(0) + ' µV', 28, C.blk, [{ x: mx - 16, y: my + 8, a: 'end' }, { x: mx + 16, y: my + 8, a: 'start' }, { x: mx - 16, y: my - 40, a: 'end' }, { x: mx + 16, y: my + 50, a: 'start' }]);
  } else {
    const lab = hline(F, L, '#777', what + ' µV', 28);
    const py = F.Y(L(Ic)); F.soft.push([F.x0, py - 3, F.x1, py + 3]);
    const p = ring(F, Ic, L(Ic), col, 11);
    vline(Ic, L(Ic));
    if (p) put(F, Ic.toFixed(2) + ' µA', 30, col, around(p[0], p[1], 1));
    lab();
  }
  return F.svg;
}

/* 立ち上がり 的拟合直线 + 0.1 µV 和数据的交点 */
function drawFit01(c) {
  const b = branchData(c), an = b.an, on = an.onset, q = an.i01, I = b.I, Vd = b.Vd, nu = b.nu, neg = c.pol < 0, k = q.k, Ic = q.I, col = C.pur;
  const fit = x => on.c0 + on.c1 * x + b.base(x), thr = x => fit(x) + 0.1;
  const dI = Math.abs(I[k] - I[k - 1]);
  const xa = Math.max(0, Math.floor((Ic - Math.max(0.9, 8 * dI)) * 10 + 1e-6) / 10), xb = Math.ceil((Ic + Math.max(0.45, 4 * dI)) * 10 - 1e-6) / 10;
  const yc = fit(Ic), top = Math.max(0.42, Vd[k] - yc + 0.08);
  const st = niceStep(top + 0.3, 5), ya = Math.floor((yc - 0.3) / st + 1e-6) * st, yb = Math.ceil((yc + top) / st - 1e-6) * st;
  const xst = niceStep(xb - xa, 5);
  const F = Fig({ xr: [xa, xb], yr: [ya, yb], xs: [xst, minorOf(xst)], ys: [st, minorOf(st)], xl: neg ? LBL.mI : LBL.I, yl: neg ? LBL.mV : LBL.V });
  const j = on.j, w = D.params.nwin, idx = [...Array(nu).keys()].filter(i => i !== k && i !== k - 1);
  if (opts.ret && I.length > nu) dots(F, I.slice(nu), Vd.slice(nu), { open: true, color: C.gry, r: 4.2 });
  dots(F, idx.filter(i => i < j - w || i >= j).map(i => I[i]), idx.filter(i => i < j - w || i >= j).map(i => Vd[i]), { r: 4.2 });
  dots(F, idx.filter(i => i >= j - w && i < j).map(i => I[i]), idx.filter(i => i >= j - w && i < j).map(i => Vd[i]), { r: 4.2, color: C.grn });
  const xl0 = Math.max(xa, on.x0);
  s('line', { x1: F.X(xl0), y1: F.Y(fit(xl0)), x2: F.X(on.x1), y2: F.Y(fit(on.x1)), stroke: C.grn, 'stroke-width': 2.2 }, F.g);
  s('line', { x1: F.X(on.x1), y1: F.Y(fit(on.x1)), x2: F.X(xb), y2: F.Y(fit(xb)), stroke: C.grn, 'stroke-width': 1.6, 'stroke-dasharray': '4 5' }, F.g);
  s('line', { x1: F.X(xa), y1: F.Y(thr(xa)), x2: F.X(xb), y2: F.Y(thr(xb)), stroke: '#777', 'stroke-width': 1.6, 'stroke-dasharray': '9 6' }, F.g);
  s('line', { x1: F.X(I[k - 1]), y1: F.Y(Vd[k - 1]), x2: F.X(I[k]), y2: F.Y(Vd[k]), stroke: col, 'stroke-width': 2.4 }, F.g);
  dots(F, [I[k - 1], I[k]], [Vd[k - 1], Vd[k]], { r: 5.4, color: col });
  const p = ring(F, Ic, thr(Ic), col, 11);
  s('line', { x1: F.X(Ic), y1: F.Y(thr(Ic)), x2: F.X(Ic), y2: F.y0, stroke: col, 'stroke-width': 1.8, 'stroke-dasharray': '4 5' }, F.g);
  const n = Math.ceil((F.y0 - F.Y(thr(Ic))) / 14); for (let i = 1; i < n; i++) F.pts.push([F.X(Ic), F.Y(thr(Ic)) + (F.y0 - F.Y(thr(Ic))) * i / n]);
  for (let x = xa; x <= xb; x += (xb - xa) / 40) { F.pts.push([F.X(x), F.Y(fit(x))]); F.pts.push([F.X(x), F.Y(thr(x))]); }
  if (p) put(F, Ic.toFixed(2) + ' µA', 30, col, around(p[0], p[1], 1));
  const xm = xa + 0.3 * (xb - xa);
  put(F, 'fit + 0.1 µV', 28, '#777', [{ x: F.X(xm), y: F.Y(thr(xm)) - 14, a: 'middle' }, { x: F.X(xa) + 10, y: F.Y(thr(xa)) - 14, a: 'start' }, { x: F.X(xm), y: F.Y(thr(xm)) - 46, a: 'middle' }]);
  put(F, 'fit', 28, C.grn, [{ x: F.X(xm), y: F.Y(fit(xm)) + 38, a: 'middle' }, { x: F.X(xa) + 30, y: F.Y(fit(xa)) + 38, a: 'middle' }, { x: F.X(xm), y: F.Y(fit(xm)) + 70, a: 'middle' }]);
  return F.svg;
}

/* 0.5 µA 附近的 dV/dI：原始电压（不扣基线）上的直线拟合 */
function drawRd(c) {
  const q = c.an.rd, I = c.I, V = c.V, nu = c.nu, neg = c.pol < 0, col = '#00808a';
  const xb = Math.max(1.2, Math.ceil((q.x1 + 0.15) * 5) / 5);
  const inx = [...Array(nu).keys()].filter(i => I[i] <= xb + 1e-9);
  const fit = x => q.c0 + q.R * x;
  let lo = Math.min(...inx.map(i => V[i]), fit(0), fit(xb)), hi = Math.max(...inx.map(i => V[i]), fit(0), fit(xb));
  const mid = (lo + hi) / 2, half = Math.max((hi - lo) / 2 * 1.25, 0.3); lo = mid - half; hi = mid + half * 1.25;
  const st = niceStep(hi - lo, 5), ya = Math.floor(lo / st + 1e-6) * st, yb = Math.ceil(hi / st - 1e-6) * st;
  const F = Fig({ xr: [-0.05, xb], yr: [ya, yb], xs: [0.2, 0.1], ys: [st, minorOf(st)], xl: neg ? LBL.mI : LBL.I, yl: neg ? LBL.mV : LBL.V });
  s('line', { x1: F.X(0.5), y1: F.y0, x2: F.X(0.5), y2: F.y1, stroke: '#aaa', 'stroke-width': 1.4, 'stroke-dasharray': '4 5' }, F.g);
  const win = i => I[i] >= q.x0 - 2e-3 && I[i] <= q.x1 + 2e-3;
  dots(F, inx.filter(i => !win(i)).map(i => I[i]), inx.filter(i => !win(i)).map(i => V[i]), { r: 4.6 });
  s('line', { x1: F.X(0), y1: F.Y(fit(0)), x2: F.X(xb), y2: F.Y(fit(xb)), stroke: col, 'stroke-width': 1.6, 'stroke-dasharray': '4 5' }, F.g);
  s('line', { x1: F.X(q.x0), y1: F.Y(fit(q.x0)), x2: F.X(q.x1), y2: F.Y(fit(q.x1)), stroke: col, 'stroke-width': 2.4 }, F.g);
  dots(F, inx.filter(win).map(i => I[i]), inx.filter(win).map(i => V[i]), { r: 5.6, color: col });
  for (let x = 0; x <= xb; x += xb / 40) F.pts.push([F.X(x), F.Y(fit(x))]);
  const lab = [{ t: 'dV', i: 1 }, '/', { t: 'dI', i: 1 }, ' = ' + (q.R < 0 ? MINUS : '') + Math.abs(q.R).toFixed(3) + ' Ω'];
  const cx = F.X(xb * 0.5), cands = [];
  [F.y1 + 50, F.y0 - 26, F.y1 + 92, F.y0 - 68].forEach(y => [cx, F.X(xb * 0.3), F.X(xb * 0.7)].forEach(x => cands.push({ x, y, a: 'middle' })));
  put(F, lab, 31, col, cands);
  put(F, '0.5 µA', 26, '#888', [{ x: F.X(0.5) + 8, y: F.y0 - 14, a: 'start' }, { x: F.X(0.5) - 8, y: F.y0 - 14, a: 'end' }, { x: F.X(0.5) + 8, y: F.y1 + 34, a: 'start' }]);
  return F.svg;
}

/* ------------------------------------------------------------------ 对比图 */
function drawCmp(kind, list) {
  const bd = list.map(branchData);
  const R = ivRanges(bd, false);
  const F = Fig({ xr: [0, R.xm], yr: kind === 'full' ? [0, R.ym] : [-1, 14], xs: R.xs, ys: kind === 'full' ? R.ys : [2, 1], xl: LBL.I, yl: LBL.V });
  const sameCfg = list.every(c => c.cfg === list[0].cfg), sameB = list.every(c => c.B === list[0].B);
  bd.forEach((b, i) => {
    const col = CMPCOL[i % CMPCOL.length];
    b.an.jumps.forEach(j => { const k = j[2]; seg(F, b.I[k], b.Vd[k], b.I[k + 1], b.Vd[k + 1], { stroke: col }); });
    dots(F, b.I.slice(0, b.nu), b.Vd.slice(0, b.nu), { color: col });
  });
  const lines = [];
  if (kind === 'low') [1, 10].forEach(v => { lines.push(hline(F, () => v, '#777', v + ' µV', 27)); const py = F.Y(v); F.soft.push([F.x0, py - 3, F.x1, py + 3]); });
  bd.forEach((b, i) => {
    const col = CMPCOL[i % CMPCOL.length], g = cfgBy[b.c.cfg];
    let lab = sameCfg ? fmtB(b.c.B) + ' mT' : sameB ? 'No.' + g.no : 'No.' + g.no + ' ' + fmtB(b.c.B) + ' mT';
    if (sameCfg && sameB) lab = runBy[b.c.run].when || b.c.date;
    if (b.c.pol < 0) lab += ' ' + MINUS + 'I';
    const cands = [], ym = kind === 'full' ? R.ym : 14;
    [0.55, 0.4, 0.7, 0.28, 0.82, 0.16, 0.9].forEach(f => {
      let k = -1; for (let q = 0; q < b.nu; q++) if (b.Vd[q] > f * ym) { k = q; break; }
      if (k < 0) k = b.nu - 1;
      const px = F.X(b.I[k]), py = F.Y(Math.min(b.Vd[k], ym));
      cands.push({ x: px - 14, y: py + 4, a: 'end' }); cands.push({ x: px + 14, y: py + 22, a: 'start' }); cands.push({ x: px - 50, y: py - 14, a: 'end' }); cands.push({ x: px + 50, y: py + 40, a: 'start' });
    });
    put(F, lab, 28, col, cands);
  });
  lines.forEach(f => f());
  return F.svg;
}

/* ------------------------------------------------------------------ 电极位置的小图 */
function wiring(g, o) {
  o = o || {}; const S = 200, cx = 100, cy = 100, r = 60;
  const svg = s('svg', { xmlns: NS, viewBox: '0 0 ' + S + ' ' + S, width: S, height: S, 'font-family': FONT, class: 'wire' });
  s('rect', { x: 0, y: 0, width: S, height: S, fill: '#fff' }, svg);
  const P = (box, rr) => { const a = D.pos[box] * Math.PI / 180; return [cx + (rr || r) * Math.cos(a), cy - (rr || r) * Math.sin(a)]; };
  s('circle', { cx, cy, r, fill: 'none', stroke: '#000', 'stroke-width': 1.6 }, svg);
  for (let k = 0; k < 36; k++) { const a = (7 + 10 * k) * Math.PI / 180; s('line', { x1: cx + (r - 2.5) * Math.cos(a), y1: cy - (r - 2.5) * Math.sin(a), x2: cx + (r + 2.5) * Math.cos(a), y2: cy - (r + 2.5) * Math.sin(a), stroke: '#999', 'stroke-width': 1.2 }, svg); }
  const a = P(g.ip), b = P(g.im), L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L;
  const tip = [b[0] - ux * 5, b[1] - uy * 5];
  s('line', { x1: a[0], y1: a[1], x2: tip[0] - ux * 8, y2: tip[1] - uy * 8, stroke: C.red, 'stroke-width': 2.2 }, svg);
  s('polygon', { points: [tip, [tip[0] - ux * 11 - uy * 4.5, tip[1] - uy * 11 + ux * 4.5], [tip[0] - ux * 11 + uy * 4.5, tip[1] - uy * 11 - ux * 4.5]].map(p => p.join(',')).join(' '), fill: C.red }, svg);
  [g.ip, g.im].forEach(bx => { const p = P(bx); s('circle', { cx: p[0], cy: p[1], r: 4.2, fill: C.red }, svg); });
  [g.vp, g.vm].forEach(bx => { const p = P(bx); s('rect', { x: p[0] - 3.8, y: p[1] - 3.8, width: 7.6, height: 7.6, fill: C.blu }, svg); });
  const dd = (x, y) => { let d = (D.pos[x] - D.pos[y]) % 360; if (d > 180) d -= 360; if (d < -180) d += 360; return d; };
  const lab = (bx, col, others) => {
    let sh = 0; others.forEach(q => { const d = dd(bx, q); if (q !== bx && Math.abs(d) <= 12) sh += (d > 0 ? 1 : -1) * (13 - Math.abs(d) * 0.5); });
    const ang = (D.pos[bx] + sh) * Math.PI / 180, x = cx + (r + 19) * Math.cos(ang), y = cy - (r + 19) * Math.sin(ang);
    const tx = s('text', { x, y: y + 5, 'font-size': 15, 'text-anchor': 'middle', fill: col }, svg); tx.textContent = bx;
  };
  const all = [g.ip, g.im, g.vp, g.vm];
  lab(g.ip, C.red, all); lab(g.im, C.red, all); lab(g.vp, C.blu, all); lab(g.vm, C.blu, all);
  return svg;
}

/* ------------------------------------------------------------------ 汇总图 */
function marker(parent, shape, px, py, col, sz, open) {
  const a = open ? { fill: '#fff', stroke: col, 'stroke-width': 2.6 } : { fill: col };
  if (shape === 'tri') return s('polygon', Object.assign({ points: [[px, py - sz * 1.15], [px - sz, py + sz * 0.75], [px + sz, py + sz * 0.75]].map(p => p.join(',')).join(' ') }, a), parent);
  if (shape === 'sq') return s('rect', Object.assign({ x: px - sz * 0.85, y: py - sz * 0.85, width: sz * 1.7, height: sz * 1.7 }, a), parent);
  return s('circle', Object.assign({ cx: px, cy: py, r: sz }, a), parent);
}
function link(F, hrefStr, title) {
  const a = s('a', { href: hrefStr, style: 'cursor:pointer' }, F.top);
  const tt = s('title', null, a); tt.textContent = title;
  return a;
}
const critVal = (c, k) => k === 'rd' ? (c.an.rd ? c.an.rd.R : null) : k === 'i01' ? (c.an.i01 ? c.an.i01.I : null) : k === 'onset' ? (c.an.onset ? c.an.onset.I : null) : k === 'jump' ? (c.an.jumps.length ? c.an.jumps[0][0] : null) : c.an[k];
/* 方向依存性的数据：ds = '35' | '0' | 'r'（35 mT ÷ 0 mT） */
function phiRows(ds, crit) {
  const mk = c => { const g = cfgBy[c.cfg]; return { c, g, th: g.phi + (c.pol < 0 ? 180 : 0), v: critVal(c, crit), lab: g.no + (c.pol < 0 ? MINUS : '') }; };
  let rows;
  if (ds === 'r') {
    rows = [];
    D.curves.filter(c => c.run === 'dir35').forEach(c => {
      const e0 = ENT[c.cfg + '/dir0/0'], c0 = e0 ? e0[c.pol > 0 ? 'p' : 'n'] : null; if (!c0) return;
      const r = mk(c), v0 = critVal(c0, crit); if (r.v === null || v0 === null) return;
      r.v35 = r.v; r.v0 = v0; r.v = r.v35 / v0; rows.push(r);
    });
  } else if (ds === 'b') rows = D.curves.filter(c => c.run === 'dir0' || c.run === 'dir35').map(c => Object.assign(mk(c), { fld: c.run === 'dir0' ? 0 : 35 })).filter(r => r.v !== null);
  else rows = D.curves.filter(c => c.run === (ds === '0' ? 'dir0' : 'dir35')).map(mk).filter(r => r.v !== null);
  return rows.sort((a, b) => a.th - b.th);
}
function phiAxis(ds, crit, rows) {
  if (ds === '35' && crit !== 'i01') return crit === 'onset' ? { max: 3, ys: [1, 0.5] } : { max: 12, ys: [2, 1] };
  const m = Math.max(...rows.map(r => r.v)), st = niceStep(m * 1.15, 6);
  return { max: Math.ceil(m * 1.06 / st - 1e-6) * st, ys: [st, minorOf(st)] };
}
/* 二重对称：v = a + b cos 2(φ − φ0)，最小二乘（不含 No.8） */
function fit2(rows) {
  const P = rows.filter(r => r.g.vfar <= 10); if (P.length < 4) return null;
  const A = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], y = [0, 0, 0];
  P.forEach(r => { const th = r.th * Math.PI / 180, f = [1, Math.cos(2 * th), Math.sin(2 * th)]; for (let i = 0; i < 3; i++) { y[i] += f[i] * r.v; for (let k = 0; k < 3; k++) A[i][k] += f[i] * f[k]; } });
  const det = M => M[0][0] * (M[1][1] * M[2][2] - M[1][2] * M[2][1]) - M[0][1] * (M[1][0] * M[2][2] - M[1][2] * M[2][0]) + M[0][2] * (M[1][0] * M[2][1] - M[1][1] * M[2][0]);
  const d0 = det(A); if (Math.abs(d0) < 1e-12) return null;
  const sol = [0, 1, 2].map(k => det(A.map((row, i) => row.map((v, q) => (q === k ? y[i] : v)))) / d0);
  const amp = Math.hypot(sol[1], sol[2]); let ph = Math.atan2(sol[2], sol[1]) / 2 * 180 / Math.PI; ph = ((ph % 180) + 180) % 180;
  const f = thDeg => sol[0] + sol[1] * Math.cos(2 * thDeg * Math.PI / 180) + sol[2] * Math.sin(2 * thDeg * Math.PI / 180);
  const res = P.reduce((q, r) => q + Math.abs(r.v - f(r.th)), 0) / P.length;
  return { a: sol[0], b: amp, phi0: ph, f, n: P.length, res };
}
const critLabOf = crit => crit === 'i100' ? [{ t: 'V', i: 1 }, ' = 100 µV'] : crit === 'jump' ? 'first jump' : crit === 'i01' ? ['onset fit + 0.1 µV'] : crit === 'rd' ? [{ t: 'dV', i: 1 }, '/', { t: 'dI', i: 1 }, ' at 0.5 µA'] : 'onset (3σ)';
let PHI_CRIT = 'i100';   /* 现在画的判据（拟合公式的写法用） */
const fitLabel = (ft, ds, pre) => { const rdq = PHI_CRIT === 'rd', d = ds === 'r' || rdq ? 3 : 2; const lhs = rdq ? [{ t: 'dV', i: 1 }, '/', { t: 'dI', i: 1 }] : ds === 'r' ? ['ratio'] : [{ t: 'I', i: 1 }, { t: 'c', sub: 1 }]; return (pre ? [pre + ':  '] : []).concat(lhs, [' = ' + (ft.a < 0 ? MINUS : '') + Math.abs(ft.a).toFixed(d) + ' + ' + ft.b.toFixed(d) + ' cos 2(', { t: 'φ', i: 1 }, ' ' + MINUS + ' ' + ft.phi0.toFixed(0) + '°)']); };
const fitText = (ft, ds) => { const rdq = PHI_CRIT === 'rd', d = ds === 'r' || rdq ? 3 : 2; return (rdq ? 'dV/dI' : ds === 'r' ? 'ratio' : 'Ic') + ' = ' + (ft.a < 0 ? MINUS : '') + Math.abs(ft.a).toFixed(d) + ' + ' + ft.b.toFixed(d) + ' cos 2(φ ' + MINUS + ' ' + ft.phi0.toFixed(0) + '°)'; };
/* 要画的拟合：单个数据一条（黑），0 mT 和 35 mT 一起时每个磁场一条（各自的颜色） */
function fitsFor(ds, rows) {
  if (ds !== 'b') { const f = fit2(rows); return f ? [{ ft: f, col: C.blk, pre: '', no8: rows.some(r => r.g.vfar > 10) }] : []; }
  return [35, 0].map(B => { const rr = rows.filter(r => r.fld === B), f = fit2(rr); return f ? { ft: f, col: FLD[B], pre: B + ' mT', no8: rr.some(r => r.g.vfar > 10) } : null; }).filter(Boolean);
}
const phiTitle = (r, ds) => 'No.' + r.lab + '   φ = ' + r.th + '°   ' + (r.fld !== undefined ? 'B = ' + r.fld + ' mT   ' : '') + (ds === 'r' ? 'Ic(35 mT) ' + r.v35.toFixed(2) + ' ÷ Ic(0 mT) ' + r.v0.toFixed(2) + ' = ' + r.v.toFixed(3) : PHI_CRIT === 'rd' ? 'dV/dI = ' + r.v.toFixed(3) + ' Ω' : 'Ic = ' + r.v.toFixed(2) + ' µA');
const FLD = { 35: C.red, 0: C.blu };
function phiMarker(a, r, px, py) { const f = r.fld !== undefined ? FLD[r.fld] : null; if (r.g.vfar > 10) marker(a, 'circ', px, py, f || C.grn, 8.5, true); else if (r.g.opp) marker(a, 'tri', px, py, f || C.red, 10.5); else marker(a, 'circ', px, py, f || C.grn, 8.5); }
/* 点上面的 No.：同一个位置只写一次 */
function phiLabels(rows) { const seen = {}, out = []; let lvl = 0, prev = -99; rows.forEach(r => { if (seen[r.lab]) return; seen[r.lab] = 1; lvl = (r.th - prev < 9) ? 1 - lvl : 0; prev = r.th; out.push({ r, lvl }); }); return out; }
function figPhi(ds, crit, rows, fts) {
  /* 图例排在框内最上面的一两行；纵轴按数据的范围取（不从 0 开始），数据留在图例下面 */
  const both = ds === 'b', cT = both ? C.blk : C.red, cC = both ? C.blk : C.grn, fs = 29;
  const hasFar = rows.some(r => r.g.vfar > 10), hasOpp = rows.some(r => r.g.opp), hasNot = rows.some(r => !r.g.opp && r.g.vfar <= 10);
  const items = [{ segs: critLabOf(crit), fs: 32 }];
  if (fts) fts.forEach(q => items.push({ segs: fitLabel(q.ft, ds, q.pre), fs: 30, fill: q.col }));
  if (!fts) {
    if (both) [[35, '35 mT'], [0, '0 mT']].forEach(q => items.push({ mk: ['circ', FLD[q[0]], 8.5, false], segs: q[1], fill: FLD[q[0]] }));
    if (hasOpp) items.push({ mk: ['tri', cT, 10.5, false], segs: [{ t: 'I', i: 1 }, '+ , ', { t: 'I', i: 1 }, MINUS + ' opposite'] });
    if (hasNot) items.push({ mk: ['circ', cC, 8.5, false], segs: 'not exactly opposite' });
    if (hasFar) items.push({ mk: ['circ', cC, 8.5, true], segs: ['No.8: ', { t: 'V', i: 1 }, ' 30° from ', { t: 'I', i: 1 }] });
  }
  const PW = 900, GAP = 38; let x = 0, row = 0;
  items.forEach(it => { it.w = (it.mk ? 30 : 0) + textW(it.segs, it.fs || fs); if (x > 0 && x + it.w > PW) { row++; x = 0; } it.row = row; it.x = x; x += it.w + GAP; });
  const nrow = row + 1, PH = 660 * (0.845 - 0.165), band = (50 + (nrow - 1) * 44 + 14) / PH;
  const vals = rows.map(r => r.v).concat(fts ? fts.flatMap(q => [...Array(37).keys()].map(i => q.ft.f(i * 10))) : []);
  const hi = Math.max(...vals), lo = Math.min(...vals);
  let ya = lo - 0.1 * Math.max(hi - lo, 0.02 * Math.abs(hi));
  if (lo >= 0) ya = Math.max(0, ya);
  if (opts.zero) ya = Math.min(0, ya);
  let st = niceStep((hi - ya) / (1 - band - 0.03), 6);
  ya = Math.floor(ya / st + 1e-6) * st;
  let yb = Math.ceil((ya + (hi - ya) / (1 - band - 0.03)) / st - 1e-6) * st;
  const F = Fig({ W: 1100, H: 660, m: { l: 0.105, r: 0.975, t: 0.845, b: 0.165 }, xr: [0, 360], yr: [ya, yb], xs: [60, 30], ys: [st, minorOf(st)], xl: LBL.phi, yl: crit === 'rd' ? LBL.rd : ds === 'r' ? LBL.ratio : LBL.Ic, ylx: 38 });
  if (ya < 0 && yb > 0) s('line', { x1: F.x0, x2: F.x1, y1: F.Y(0), y2: F.Y(0), stroke: '#999', 'stroke-width': 1.3 }, F.g);
  if (fts) fts.forEach(q => { let dd = ''; for (let th = 0; th <= 360; th += 2) dd += (th ? 'L' : 'M') + F.X(th).toFixed(1) + ' ' + F.Y(q.ft.f(th)).toFixed(1); s('path', { d: dd, fill: 'none', stroke: q.col, 'stroke-width': 2 }, F.g); });
  rows.forEach(r => {
    const px = F.X(r.th), py = F.Y(r.v);
    const a = link(F, hrefCurve(r.c), phiTitle(r, ds));
    s('circle', { cx: px, cy: py, r: 15, fill: 'transparent' }, a);
    phiMarker(a, r, px, py);
  });
  phiLabels(rows).forEach(q => {
    const px = F.X(q.r.th), ty = F.y1 - 8 - q.lvl * 46;
    const tx = s('text', { x: px + 6, y: ty, 'font-size': 18, transform: 'rotate(-90 ' + (px + 6) + ' ' + ty + ')' }, F.top); tx.textContent = q.r.lab;
  });
  items.forEach(it => {
    const bx = F.x0 + 22 + it.x, by = F.y1 + 46 + it.row * 44;
    if (it.mk) marker(F.top, it.mk[0], bx + 10, by - 10, it.mk[1], it.mk[2], it.mk[3]);
    rich(F.top, bx + (it.mk ? 30 : 0), by, it.segs, it.fs || fs, it.fill ? { fill: it.fill } : null);
  });
  return F.svg;
}
function figPolar(ds, crit, rows, fts) {
  const vmin = Math.min(...rows.map(r => r.v)), vmax = Math.max(...rows.map(r => r.v)), neg = vmin < 0;
  const rmax = neg ? Math.ceil(vmax / niceStep(vmax - vmin, 2.5) - 1e-6) * niceStep(vmax - vmin, 2.5) : phiAxis(ds, crit, rows).max, rmin = neg ? Math.floor(vmin / niceStep(vmax - vmin, 2.5) + 1e-6) * niceStep(vmax - vmin, 2.5) : 0, W = 820, H = fts ? 908 + 44 * fts.length : 900, cx = 410, cy = 512, R = 255;
  const svg = s('svg', { xmlns: NS, viewBox: '0 0 ' + W + ' ' + H, width: W, height: H, 'font-family': FONT });
  s('rect', { x: 0, y: 0, width: W, height: H, fill: '#fff' }, svg);
  const P = (th, v) => { const a = th * Math.PI / 180, rr = Math.max(0, (v - rmin) / (rmax - rmin)) * R; return [cx + rr * Math.cos(a), cy - rr * Math.sin(a)]; };
  const grid = s('g', { stroke: '#b0b0b0', 'stroke-width': 1.1, fill: 'none' }, svg);
  const rst = niceStep(rmax - rmin, 2.5), dgt = rst >= 1 ? 0 : rst >= 0.1 ? 1 : 2;
  for (let v = rmin + rst; v <= rmax + 1e-9; v += rst) s('circle', { cx, cy, r: (v - rmin) / (rmax - rmin) * R }, grid);
  if (neg) s('circle', { cx, cy, r: (0 - rmin) / (rmax - rmin) * R, fill: 'none', stroke: '#555', 'stroke-width': 1.8, 'stroke-dasharray': '7 5' }, svg);
  for (let th = 0; th < 360; th += 30) { const p = P(th, rmax); s('line', { x1: cx, y1: cy, x2: p[0], y2: p[1] }, grid); }
  s('circle', { cx, cy, r: R, fill: 'none', stroke: '#000', 'stroke-width': 2.5 }, svg);
  /* 半径的数字放在离数据点最远的方向 */
  const tks = []; for (let v = rmin + rst; v < rmax - 1e-9; v += rst) tks.push(Math.abs(v) < 1e-9 ? 0 : v);
  let bestA = 105, bestD = -1;
  [105, 75, 135, 45, 165, 15, 195, 345, 225, 315, 255, 285].forEach(a => {
    let d = 1e9;
    tks.forEach(v => { const q = P(a, v); rows.forEach(r => { const p = P(r.th, r.v); d = Math.min(d, Math.hypot(p[0] - q[0], p[1] - q[1])); }); if (fts) fts.forEach(z => { for (let th = 0; th < 360; th += 3) { const p = P(th, z.ft.f(th)); d = Math.min(d, Math.hypot(p[0] - q[0], p[1] - q[1]) + 6); } }); });
    if (d > bestD + 4) { bestD = d; bestA = a; }
  });
  const rlab = s('g', null, svg);
  tks.forEach(v => {
    const p = P(bestA, v), tt = (v < 0 ? MINUS : '') + Math.abs(v).toFixed(dgt), w = textW(tt, 30);
    s('rect', { x: p[0] - w / 2 - 4, y: p[1] - 17, width: w + 8, height: 32, fill: '#fff' }, rlab);
    const tx = s('text', { x: p[0], y: p[1] + 10, 'font-size': 30, 'text-anchor': 'middle' }, rlab); tx.textContent = tt;
  });
  for (let th = 0; th < 360; th += 30) { const a = th * Math.PI / 180, x = cx + (R + 98) * Math.cos(a), y = cy - (R + 98) * Math.sin(a); const tx = s('text', { x, y: y + 12, 'font-size': 34, 'text-anchor': 'middle' }, svg); tx.textContent = th + '°'; }
  const top = s('g', null, svg);
  if (fts) fts.forEach(z => { let dd = ''; for (let th = 0; th <= 360; th += 2) { const p = P(th, z.ft.f(th)); dd += (th ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); } s('path', { d: dd + 'Z', fill: 'none', stroke: z.col, 'stroke-width': 2 }, top); });
  rows.forEach(r => {
    const p = P(r.th, r.v), a = s('a', { href: hrefCurve(r.c), style: 'cursor:pointer' }, top);
    const tt = s('title', null, a); tt.textContent = phiTitle(r, ds);
    s('circle', { cx: p[0], cy: p[1], r: 15, fill: 'transparent' }, a);
    phiMarker(a, r, p[0], p[1]);
  });
  phiLabels(rows).forEach(q => {
    const ang = q.r.th * Math.PI / 180, rr = R + 20 + q.lvl * 24;
    const tx = s('text', { x: cx + rr * Math.cos(ang), y: cy - rr * Math.sin(ang) + 6, 'font-size': 17, 'text-anchor': 'middle' }, top); tx.textContent = q.r.lab;
  });
  rich(svg, 24, 62, crit === 'rd' ? LBL.rd : ds === 'r' ? LBL.ratio : LBL.Ic, 41);
  rich(svg, 24, 116, critLabOf(crit), 33);
  if (fts) fts.forEach((z, i) => rich(svg, W / 2, H - 22 - (fts.length - 1 - i) * 44, fitLabel(z.ft, ds, z.pre), 31, { 'text-anchor': 'middle', fill: z.col }));
  if (!fts) {
    const hasFar = rows.some(r => r.g.vfar > 10), hasOpp = rows.some(r => r.g.opp), hasNot = rows.some(r => !r.g.opp && r.g.vfar <= 10);
    let y = 34; const lx = ds === 'r' ? 520 : 470, both = ds === 'b', cT = both ? C.blk : C.red, cC = both ? C.blk : C.grn;
    if (both) [[35, '35 mT'], [0, '0 mT']].forEach((q, i) => { marker(svg, 'circ', 36, 152 + i * 38, FLD[q[0]], 8.5); rich(svg, 56, 162 + i * 38, q[1], 28, { fill: FLD[q[0]] }); });
    if (hasOpp) { marker(svg, 'tri', lx, y, cT, 10.5); rich(svg, lx + 22, y + 10, [{ t: 'I', i: 1 }, '+ , ', { t: 'I', i: 1 }, MINUS + '  opposite'], 28); y += 38; }
    if (hasNot) { marker(svg, 'circ', lx, y, cC, 8.5); rich(svg, lx + 22, y + 10, 'not exactly opposite', 28); y += 38; }
    if (hasFar) { marker(svg, 'circ', lx, y, cC, 8.5, true); rich(svg, lx + 22, y + 10, ['No.8: ', { t: 'V', i: 1 }, ' 30° from ', { t: 'I', i: 1 }], 28); }
  }
  return svg;
}
function figB(rows, xr, xs, fit) {
  rows = rows.filter(r => r.c.B >= xr[0] - 1e-9 && r.c.B <= xr[1] + 1e-9);
  let yr = [0, 14], ys = [2, 1];
  if (fit) {   /* 分段图：纵轴按数据的范围取 */
    let lo = 1e9, hi = -1e9;
    rows.forEach(r => ['i1', 'i10', 'i100'].forEach(k => { const v = r.c.an[k]; if (v !== null) { lo = Math.min(lo, v); hi = Math.max(hi, v); } }));
    const wide = hi - lo > 7;
    const q = wide ? 2 : 1;
    yr = [Math.max(0, Math.floor((lo - 0.25) / q) * q), Math.ceil((hi + 0.25) / q) * q]; ys = wide ? [2, 1] : [1, 0.5];
  }
  const F = Fig({ H: 500, m: { l: 0.135, r: 0.96, t: 0.955, b: 0.2 }, xr, yr, xs, ys, xl: LBL.B, yl: LBL.Ic, ylx: 36 });
  const defs = [['i100', C.red, 'circ', '100 µV', 5.6], ['i10', C.blk, 'sq', '10 µV', 5.6], ['i1', C.blu, 'tri', '1 µV', 6.2]];
  const dense = rows.length > 30;
  defs.forEach(d => rows.forEach(r => {
    const v = r.c.an[d[0]]; if (v === null) return;
    if (!F.inY(v)) return;
    const px = F.X(r.c.B), py = F.Y(v);
    const a = link(F, hrefCurve(r.c), 'B = ' + fmtB(r.c.B) + ' mT   Ic(' + d[3] + ') = ' + v.toFixed(2) + ' µA');
    s('circle', { cx: px, cy: py, r: dense ? 5 : 11, fill: 'transparent' }, a);
    marker(a, d[2], px, py, d[1], dense ? d[4] * 0.82 : d[4] * 1.15);
    F.pts.push([px, py]);
  }));
  defs.forEach(d => {
    const c = [];
    [0.72, 0.55, 0.85, 0.4, 0.25, 0.93, 0.15].forEach(f => {
      const Bt = xr[0] + f * (xr[1] - xr[0]); let best = null;
      rows.forEach(r => { if (r.c.an[d[0]] !== null && (!best || Math.abs(r.c.B - Bt) < Math.abs(best.c.B - Bt))) best = r; });
      if (!best) return;
      const px = F.X(best.c.B), py = F.Y(best.c.an[d[0]]);
      [-24, 46, -52, 74, -80, 102].forEach(dy => [0, 46, -46].forEach(dx => c.push({ x: px + dx, y: py + dy, a: 'middle' })));
    });
    put(F, d[3], 30, d[1], c);
  });
  return F.svg;
}
/* dV/dI(0.5 µA) – B，以及到 Rn 一半的磁场 */
function hcOf(rows) {
  const P = rows.filter(r => r.c.an.rd).map(r => [r.c.B, r.c.an.rd.R]);
  if (P.length < 3) return null;
  const top = P[P.length - 1], Rn = top[1];
  if (Rn < 5) return null;                      /* 没有到常伝導 */
  const at = f => { for (let i = 1; i < P.length; i++) if (P[i - 1][1] < f * Rn && P[i][1] >= f * Rn) return { B: P[i - 1][0] + (f * Rn - P[i - 1][1]) / (P[i][1] - P[i - 1][1]) * (P[i][0] - P[i - 1][0]), lo: P[i - 1][0], hi: P[i][0] }; return null; };
  return { Rn, Bn: top[0], h50: at(0.5), h10: at(0.1), h90: at(0.9) };
}
function figRB(rows, xr, xs, fitY, hc) {
  rows = rows.filter(r => r.c.an.rd && r.c.B >= xr[0] - 1e-9 && r.c.B <= xr[1] + 1e-9);
  const col = '#00808a', vs = rows.map(r => r.c.an.rd.R);
  let lo = Math.min(0, ...vs), hi = Math.max(...vs);
  if (fitY) { const p = Math.max(0.08 * (hi - lo), 0.05); lo -= p; hi += 2.2 * p; } else { hi *= 1.12; if (lo > -0.05 * hi) lo = 0; }
  const st = niceStep(hi - lo, 6), ya = Math.floor(lo / st + 1e-6) * st, yb = Math.ceil(hi / st - 1e-6) * st;
  const F = Fig({ H: 500, m: { l: 0.135, r: 0.96, t: 0.955, b: 0.2 }, xr, yr: [ya, yb], xs, ys: [st, minorOf(st)], xl: LBL.B, yl: LBL.rd, ylx: 36 });
  if (ya < 0) s('line', { x1: F.x0, x2: F.x1, y1: F.Y(0), y2: F.Y(0), stroke: '#999', 'stroke-width': 1.3 }, F.g);
  const dense = rows.length > 30;
  rows.forEach(r => {
    const v = r.c.an.rd.R, px = F.X(r.c.B), py = F.Y(v);
    const a = link(F, hrefCurve(r.c), 'B = ' + fmtB(r.c.B) + ' mT   dV/dI = ' + v.toFixed(3) + ' Ω');
    s('circle', { cx: px, cy: py, r: dense ? 5 : 11, fill: 'transparent' }, a);
    marker(a, 'circ', px, py, col, dense ? 4.6 : 6.4);
    F.pts.push([px, py]);
  });
  if (hc && hc.h50 && !fitY) {
    const half = hc.Rn / 2, later = [];
    later.push(hline(F, () => hc.Rn, '#777', [{ t: 'R', i: 1 }, { t: 'n', sub: 1 }], 28));
    later.push(hline(F, () => half, '#777', [{ t: 'R', i: 1 }, { t: 'n', sub: 1 }, ' / 2'], 28));
    [hc.Rn, half].forEach(v => { const py = F.Y(v); F.soft.push([F.x0, py - 3, F.x1, py + 3]); });
    const p = ring(F, hc.h50.B, half, C.red, 11);
    s('line', { x1: F.X(hc.h50.B), y1: F.Y(half), x2: F.X(hc.h50.B), y2: F.y0, stroke: C.red, 'stroke-width': 1.8, 'stroke-dasharray': '4 5' }, F.g);
    const n = Math.ceil((F.y0 - F.Y(half)) / 14); for (let i = 1; i < n; i++) F.pts.push([F.X(hc.h50.B), F.Y(half) + (F.y0 - F.Y(half)) * i / n]);
    if (p) put(F, hc.h50.B.toFixed(0) + ' mT', 30, C.red, around(p[0], p[1], 1));
    later.forEach(f => f());
  }
  return F.svg;
}
function rowsB3() {
  const pick = (run, B, pol) => { const e = ENT['No03_I38-19_V37-20/' + run + '/' + B]; return e ? e[pol] : null; };
  const out = [];
  for (let k = 0; k <= 120; k++) { const c = pick('fine', k * 0.25, 'p'); if (c) out.push({ c }); }
  [35, 40, 50, 150, 180, 210, 240].forEach(B => { const c = pick('single', B, 'p'); if (c) out.push({ c }); });
  [45, 60, 75, 90, 105, 120].forEach(B => { const c = pick('step15', B, 'n'); if (c) out.push({ c }); });
  return out.sort((a, b) => a.c.B - b.c.B);
}
const rowsB7 = () => (byRun.fine7 || []).filter(e => e.p).map(e => ({ c: e.p }));

/* ------------------------------------------------------------------ 图的卡片 + 下载 */
function download(svg, name, png) {
  const src = new XMLSerializer().serializeToString(svg);
  const go = (url, fn) => { const a = h('a', { href: url, download: fn }); document.body.append(a); a.click(); a.remove(); };
  if (!png) return go('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(src), name + '.svg');
  const img = new Image(), W = +svg.getAttribute('width'), H = +svg.getAttribute('height'), k = 2.5;
  img.onload = () => {
    const cv = h('canvas', { width: W * k, height: H * k }), ctx = cv.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height); ctx.drawImage(img, 0, 0, cv.width, cv.height);
    go(cv.toDataURL('image/png'), name + '.png');
  };
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(src);
}
let closeZoom = null;
function zoomView(svg, cap) {
  if (closeZoom) closeZoom();
  const W = +svg.getAttribute('width'), H = +svg.getAttribute('height');
  const cl = svg.cloneNode(true);
  cl.removeAttribute('width'); cl.removeAttribute('height'); cl.removeAttribute('class');
  const stage = h('div', { class: 'lbstage' }, cl);
  const w = Math.min(window.innerWidth * 0.95, (window.innerHeight - 96) * W / H);
  stage.style.width = w + 'px'; stage.style.height = (w * H / W) + 'px';
  let k = 1, tx = 0, ty = 0;
  const apply = () => { if (k <= 1.001) { k = 1; tx = ty = 0; } const mx = w * (k - 1), my = w * H / W * (k - 1); tx = Math.min(0, Math.max(-mx, tx)); ty = Math.min(0, Math.max(-my, ty)); cl.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + k + ')'; stage.classList.toggle('zoomed', k > 1); };
  const zoomAt = (f, cx, cy) => { const k2 = Math.min(12, Math.max(1, k * f)); f = k2 / k; tx = cx - (cx - tx) * f; ty = cy - (cy - ty) * f; k = k2; apply(); };
  const mid = f => zoomAt(f, w / 2, w * H / W / 2);
  const bar = h('div', { class: 'lbbar' }, h('b', null, cap), h('span', null, t('zoomHint')),
    h('button', { onclick: () => mid(1.5) }, '＋'), h('button', { onclick: () => mid(1 / 1.5) }, '－'), h('button', { onclick: () => { k = 1; apply(); } }, '1:1'), h('button', { class: 'x', onclick: () => closeZoom() }, '✕'));
  const ov = h('div', { class: 'lb' }, bar, stage);
  stage.addEventListener('wheel', ev => { ev.preventDefault(); const r = stage.getBoundingClientRect(); zoomAt(Math.exp(-ev.deltaY * 0.0018), ev.clientX - r.left, ev.clientY - r.top); }, { passive: false });
  let drag = null, moved = false;
  stage.addEventListener('pointerdown', ev => { drag = [ev.clientX, ev.clientY]; moved = false; });
  window.addEventListener('pointermove', onMove); window.addEventListener('pointerup', onUp);
  function onMove(ev) { if (!drag) return; const dx = ev.clientX - drag[0], dy = ev.clientY - drag[1]; if (Math.abs(dx) + Math.abs(dy) > 3) moved = true; tx += dx; ty += dy; drag = [ev.clientX, ev.clientY]; apply(); }
  function onUp() { drag = null; }
  stage.addEventListener('click', ev => { if (moved) { ev.preventDefault(); ev.stopPropagation(); } }, true);
  stage.addEventListener('dblclick', ev => { const r = stage.getBoundingClientRect(); if (k > 1) { k = 1; apply(); } else zoomAt(2.5, ev.clientX - r.left, ev.clientY - r.top); });
  ov.addEventListener('click', ev => { if (ev.target === ov) closeZoom(); });
  closeZoom = () => { ov.remove(); window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', onUp); closeZoom = null; };
  document.body.append(ov);
}
function figcard(svg, cap, name) {
  svg.style.cursor = 'zoom-in';
  svg.addEventListener('click', ev => { if (ev.target.closest && ev.target.closest('a')) return; zoomView(svg, cap); });
  return h('div', { class: 'figcard' }, svg,
    h('div', { class: 'cap' }, h('b', null, cap), h('a', { onclick: () => zoomView(svg, cap) }, '⤢ ' + t('zoom')), h('a', { onclick: () => download(svg, name, true) }, 'PNG'), h('a', { onclick: () => download(svg, name, false) }, 'SVG')));
}

/* ------------------------------------------------------------------ pages */
const main = document.getElementById('main'), side = document.getElementById('side');
function renderSide(route) {
  side.innerHTML = '';
  const A = (hrefStr, on, ...kids) => h('a', { href: hrefStr, class: on ? 'on' : '' }, ...kids);
  side.append(A('#/', route[0] === '', t('home')));
  side.append(h('h4', null, t('sums')));
  const phiDs = route[0] === 'sum' && route[1] === 'phi' ? (['0', 'r', 'b'].includes(route[2]) ? route[2] : '35') : null;
  side.append(A('#/sum/phi/35', phiDs === '35', t('sumPhi')));
  if (byRun.dir0) { side.append(A('#/sum/phi/0', phiDs === '0', t('sumPhi0'))); side.append(A('#/sum/phi/b', phiDs === 'b', t('sumPhiB'))); side.append(A('#/sum/phi/r', phiDs === 'r', t('sumPhiR'))); }
  side.append(A('#/sum/b3', route[0] === 'sum' && route[1] === 'b3', t('sumB3')));
  side.append(A('#/sum/b7', route[0] === 'sum' && route[1] === 'b7', t('sumB7')));
  side.append(A('#/sum/rb3', route[0] === 'sum' && route[1] === 'rb3', t('sumRB3')));
  side.append(A('#/sum/rb7', route[0] === 'sum' && route[1] === 'rb7', t('sumRB7')));
  side.append(h('h4', null, t('series')));
  SERIES.forEach(sr => {
    const n = sr.runs.reduce((a, r) => a + (byRun[r] ? byRun[r].length : 0), 0);
    if (n) side.append(A('#/series/' + sr.id, route[0] === 'series' && route[1] === sr.id, t('s_' + sr.id), h('span', { class: 'cnt' }, n)));
  });
  side.append(h('h4', null, t('cfgs')));
  const cfgLink = g => {
    const n = Object.values(byCfg[g.id]).reduce((a, l) => a + l.length, 0);
    side.append(A('#/cfg/' + g.id, route[0] === 'iv' && route[1] === g.id,
      h('span', { class: 'no' }, cfgName(g)), h('span', { class: 'phi' }, g.phi + '°'),
      h('span', { class: 'w' }, g.ip + '→' + g.im + (isAlt(g) ? ' · V ' + g.vp + MINUS + g.vm : '')), h('span', { class: 'cnt' }, n)));
  };
  D.cfgs.filter(g => !isAlt(g)).forEach(cfgLink);
  if (D.cfgs.some(isAlt)) { side.append(h('h4', null, t('altH'))); D.cfgs.filter(isAlt).forEach(cfgLink); }
  const on = side.querySelector('a.on');
  if (on && (on.offsetTop < side.scrollTop || on.offsetTop > side.scrollTop + side.clientHeight - 40)) side.scrollTop = on.offsetTop - 120;
}
function fieldSummary(cfgId) {
  const Bs = new Set(); let n = 0;
  Object.values(byCfg[cfgId]).forEach(l => l.forEach(e => { Bs.add(e.B); n += (e.p ? 1 : 0) + (e.n ? 1 : 0); }));
  const a = [...Bs].sort((x, y) => x - y);
  return { n, txt: a.length === 1 ? fmtB(a[0]) + ' mT' : fmtB(a[0]) + '–' + fmtB(a[a.length - 1]) + ' mT' };
}
function renderHome() {
  const Bs = new Set(D.curves.map(c => c.B));
  main.append(h('h1', null, 'flower Ta', h('sub', null, '1.6'), 'Te', h('small', null, '36 電極 · I–V · 2026/12/20–12/23')));
  main.append(h('p', { class: 'lead' }, t('homeLead')));
  main.append(h('div', { class: 'stat' },
    h('div', null, h('b', null, D.curves.length), h('span', null, t('nCurves'))),
    h('div', null, h('b', null, D.cfgs.length), h('span', null, t('nCfg'))),
    h('div', null, h('b', null, Bs.size), h('span', null, t('nB'))),
    h('div', null, h('b', null, '0–240 mT'), h('span', null, t('range')))));
  main.append(h('h2', null, t('cfgs')));
  const mkCards = list => {
    const cards = h('div', { class: 'cards' });
    [...list].sort((a, b) => (a.phi - b.phi) || (a.vp - b.vp)).forEach(g => {
      const fs = fieldSummary(g.id);
      cards.append(h('a', { class: 'card', href: '#/cfg/' + g.id }, wiring(g),
        h('div', { class: 't' }, cfgName(g), h('span', null, g.phi + '°')),
        h('div', { class: 's' }, fs.txt + ' · ' + fs.n + ' ' + t('nCurves'))));
    });
    return cards;
  };
  main.append(mkCards(D.cfgs.filter(g => !isAlt(g))));
  if (D.cfgs.some(isAlt)) { main.append(h('h2', null, t('altH'))); main.append(mkCards(D.cfgs.filter(isAlt))); }
  main.append(h('p', { class: 'lead', style: 'margin-top:14px' }, t('posNote')));
  main.append(h('p', { class: 'lead' }, t('dl') + ': ', h('a', { href: 'data/index_all_IV.csv', download: '' }, t('all'))));
}
function chipsFor(list, cur, labeler, dense) {
  const box = h('div', { class: 'chips' + (dense ? ' dense' : '') });
  list.forEach(e => {
    const pol = cur && cur.pol && e[cur.pol === 'b' ? 'p' : cur.pol] && (cur.pol !== 'b' || e.n) ? cur.pol : null;
    box.append(h('a', { class: 'chip' + (cur && cur.e === e ? ' on' : ''), href: href(e, pol) }, labeler(e)));
  });
  return box;
}
function renderSeries(id) {
  const sr = SERIES.find(x => x.id === id); if (!sr) return renderHome();
  main.append(h('h1', null, t('s_' + id)));
  const box = h('div', { class: 'runs' });
  sr.runs.forEach(rid => {
    const list = byRun[rid]; if (!list) return;
    const multiCfg = new Set(list.map(e => e.cfg)).size > 1, multiB = new Set(list.map(e => e.B)).size > 1;
    const r = runBy[rid];
    box.append(h('div', { class: 'run' }, h('div', { class: 'name' }, h('b', null, r[lang]), r.when),
      chipsFor(list, null, e => { const g = cfgBy[e.cfg]; return multiCfg ? cfgName(g) + (multiB ? ' · ' + fmtB(e.B) + ' mT' : ' · ' + g.phi + '°') : fmtB(e.B); }, list.length > 40)));
  });
  main.append(box);
}
function valTable(curves) {
  const tb = h('table', { class: 'vals' });
  const row = (label, col, f) => {
    const tr = h('tr', null, h('th', null, col ? h('span', { class: 'dot', style: 'color:' + col }) : null, label));
    curves.forEach(c => { const v = f(c); tr.append(h('td', { class: 'num' }, ...(Array.isArray(v) ? v : [v]))); });
    tb.append(tr);
  };
  const ua = v => v === null || v === undefined ? h('small', null, t('notReached')) : v.toFixed(2) + ' µA';
  if (curves.length > 1) row('', null, c => c.pol > 0 ? '+I' : MINUS + 'I');
  row(t('onset'), C.grn, c => c.an.onset ? [c.an.onset.I.toFixed(2) + ' µA ', h('small', null, 'σ = ' + c.an.onset.sig.toFixed(3) + ' µV')] : h('small', null, t('none')));
  row(t('thRd'), '#00808a', c => c.an.rd ? [(c.an.rd.R < 0 ? MINUS : '') + Math.abs(c.an.rd.R).toFixed(3) + ' Ω ', h('small', null, '± ' + (c.an.rd.se === null ? '–' : c.an.rd.se.toFixed(3)) + ' Ω, ' + c.an.rd.n + ' pts')] : h('small', null, t('none')));
  row(t('th01'), C.pur, c => c.an.i01 ? c.an.i01.I.toFixed(2) + ' µA' : h('small', null, t('none')));
  row(t('th', 1), C.blu, c => ua(c.an.i1));
  row(t('th', 5), null, c => ua(c.an.i5));
  row(t('th', 10), C.blk, c => ua(c.an.i10));
  row(t('th', 100), C.red, c => ua(c.an.i100));
  row(t('jump'), C.org, c => c.an.jumps.length ? [c.an.jumps[0][0].toFixed(2) + ' µA ', h('small', null, 'ΔV = ' + c.an.jumps[0][1].toFixed(0) + ' µV')] : h('small', null, t('none')));
  if (curves.some(c => c.an.jumps.length > 1)) row(t('jumps'), null, c => c.an.jumps.length > 1 ? h('small', null, c.an.jumps.slice(1).map(j => j[0].toFixed(2) + ' µA (' + j[1].toFixed(0) + ' µV)').join(', ')) : h('small', null, t('none')));
  row(t('rtop'), null, c => c.an.rtop === null ? h('small', null, t('none')) : [c.an.rtop.toFixed(1) + ' Ω ', h('small', null, '@ ' + c.I[c.nu - 1].toFixed(1) + ' µA')]);
  row(t('base'), null, c => h('small', null, c.an.off.toFixed(2) + ' µV ' + (c.an.slope < 0 ? MINUS : '+') + ' ' + Math.abs(c.an.slope).toFixed(3) + ' µV/µA × I'));
  row(t('pts'), null, c => h('small', null, t('ptsv', c.nu, c.n)));
  row(t('temp'), null, c => h('small', null, c.T.toFixed(1) + ' mK'));
  row(t('date'), null, c => h('small', null, c.date));
  return tb;
}
function renderIV(cfgId, runId, Bs, pol) {
  const g = cfgBy[cfgId]; if (!g) return renderHome();
  let e = ENT[cfgId + '/' + runId + '/' + Bs];
  if (!e) { e = firstEntry(cfgId); pol = null; }
  if (pol === 'b' && !(e.p && e.n)) pol = null;
  if (!pol || (pol !== 'b' && !e[pol])) pol = e.p ? 'p' : 'n';
  const cur = { e, pol };
  const curves = pol === 'b' ? [e.p, e.n] : [e[pol]];
  curIV = { g, e, pol };
  /* 返回 */
  const nav = h('div', { class: 'backbar' });
  if (backTo && backTo.hash !== '#/') nav.append(h('a', { class: 'bbtn main', href: backTo.hash }, t('back') + ' ' + backTo.label()));
  nav.append(h('a', { class: 'bbtn' + (backTo && backTo.hash !== '#/' ? '' : ' main'), href: '#/' }, t('toHome')));
  main.append(nav);
  /* 头部 */
  main.append(h('h1', null, cfgName(g), h('small', null, 'φ = ' + g.phi + '°')));
  main.append(h('div', { class: 'cfghead' }, wiring(g),
    h('div', { class: 'meta' },
      h('div', null, h('b', { class: 'r' }, 'I+ ' + g.ip + ' → I' + MINUS + ' ' + g.im), '　', h('b', { class: 'b' }, 'V+ ' + g.vp + ' , V' + MINUS + ' ' + g.vm)),
      h('div', null, g.opp ? t('opp') : t('notopp'), ' · ', g.vfar > 10 ? t('vfar', g.vfar) : t('vnear')),
      null)));
  if (isAlt(g) && mainOf(g)) { const m = mainOf(g); main.append(h('div', { class: 'note' }, t('altNote', g.no, g.vp + MINUS + g.vm), ' ', h('a', { href: '#/cfg/' + m.id, style: 'font-weight:600' }, 'No.' + m.no + '（V ' + m.vp + MINUS + m.vm + '）→'))); }
  if (g.note[lang]) main.append(h('div', { class: 'note' }, g.note[lang]));
  /* 磁场 chips */
  const box = h('div', { class: 'runs' });
  Object.keys(byCfg[cfgId]).sort((a, b) => runBy[a].ord - runBy[b].ord).forEach(rid => {
    const list = byCfg[cfgId][rid], r = runBy[rid];
    box.append(h('div', { class: 'run' }, h('div', { class: 'name' }, h('b', null, r[lang]), r.when),
      chipsFor(list, cur, x => [fmtB(x.B), h('span', { class: 'u' }, list.length <= 30 ? ' mT' : '')], list.length > 30)));
  });
  main.append(box);
  /* 工具条 */
  const r = runBy[e.run];
  const bar = h('div', { class: 'bar' }, h('div', { class: 'title' }, 'B = ' + fmtB(e.B) + ' mT', h('small', null, r[lang] + (r.when ? ' · ' + r.when : '') + ' · T ≈ ' + curves[0].T.toFixed(0) + ' mK')));
  if (e.p && e.n) {
    const sg = h('div', { class: 'pol' }, h('span', { class: 'polt' }, t('polT')));
    ['p', 'n', 'b'].forEach(k => sg.append(h('a', { href: href(e, k), class: 'p' + k + (pol === k ? ' on' : '') }, t('pol_' + k))));
    main.append(sg);
  }
  const ck = (key, label) => { const i = h('input', { type: 'checkbox' }); i.checked = opts[key]; i.addEventListener('change', () => { opts[key] = i.checked; render(true); }); return h('label', { class: 'ck' }, i, label); };
  if (curves.some(c => c.n > c.nu)) bar.append(ck('ret', t('ret')));
  bar.append(ck('raw', t('raw')));
  const pkeys = curves.map(pinKey), allIn = pkeys.every(k => pins.includes(k));
  bar.append(h('button', { class: 'btn' + (allIn ? ' on' : ''), onclick: () => { if (allIn) pins = pins.filter(k => !pkeys.includes(k)); else pkeys.forEach(k => { if (!pins.includes(k)) pins.push(k); }); render(true); } }, allIn ? t('pinned') : t('pin')));
  bar.append(h('span', { class: 'kbd', html: '<kbd>←</kbd><kbd>→</kbd> ' + t('keys') + '　<kbd>↑</kbd><kbd>↓</kbd> ' + t('keys2') }));
  main.append(bar);
  [...new Set(curves.filter(c => !(g.note[lang] && c.note[lang] === g.note[lang])).map(c => (c.aborted ? t('aborted') + ' ' : '') + c.note[lang]))].forEach(tx => { if (tx) main.append(h('div', { class: 'note' }, tx)); });
  /* 图 */
  const both = pol === 'b';
  const name = cfgName(g).replace('.', '') + '_B' + fmtB(e.B) + 'mT_' + e.run + (both ? '' : pol === 'p' ? '_Ipos' : '_Ineg');
  const cards = [figcard(drawIV('full', curves, both, true), t('capFull'), 'IV_' + name), figcard(drawIV('low', curves, both, true), t('capLow'), 'IV_low_' + name)];
  if (!both) {
    const c0 = curves[0];
    if (c0.an.onset) cards.push(figcard(drawIV('onset', curves, false, true), t('capOn'), 'IV_onset_' + name));
    if (c0.an.i01) cards.push(figcard(drawFit01(c0), t('cap01'), 'IV_fit0p1uV_' + name));
    [1, 10, 100].forEach(v => { if (c0.an['i' + v] !== null) cards.push(figcard(drawClose(c0, v), t('capTh', v), 'IV_' + v + 'uV_' + name)); });
    if (c0.an.jumps.length) cards.push(figcard(drawClose(c0, 'jump'), t('capJump'), 'IV_jump_' + name));
    if (c0.an.rd) cards.push(figcard(drawRd(c0), t('capRd'), 'IV_dVdI_0p5uA_' + name));
  }
  const figs = h('div', { class: 'figs' + (cards.length < 3 ? ' two' : '') }, cards);
  main.append(figs);
  /* 数值 + 说明 */
  const how = h('div', { class: 'how' }, h('h3', null, t('how')));
  const ul = h('ul', null);
  const an = curves[0].an;
  ul.append(h('li', null, t('how1')));
  ul.append(h('li', null, an.method === 'field' ? t('how2f', (an.slope < 0 ? MINUS : '') + Math.abs(an.slope).toFixed(3)) : t('how2d')));
  ul.append(h('li', null, h('span', { class: 'c', style: 'color:' + C.grn }, '● '), t('how3', D.params.nwin, D.params.nkeep)));
  ul.append(h('li', null, h('span', { class: 'c', style: 'color:' + C.pur }, '● '), t('how01')));
  ul.append(h('li', null, h('span', { class: 'c', style: 'color:' + C.blu }, '● '), h('span', { class: 'c' }, '● '), h('span', { class: 'c', style: 'color:' + C.red }, '● '), t('how4')));
  ul.append(h('li', null, h('span', { class: 'c', style: 'color:' + C.org }, '● '), t('how5')));
  ul.append(h('li', null, h('span', { class: 'c', style: 'color:#00808a' }, '● '), t('howRd')));
  how.append(ul);
  const files = h('div', { class: 'files' }, h('b', null, t('files')));
  [...new Set(curves.map(c => c.csv))].forEach(f => files.append(h('div', null, t('fcsv') + ': ', h('a', { href: f, download: '' }, f.split('/').pop()))));
  [...new Set(curves.map(c => c.src))].forEach(f => files.append(h('div', null, t('fsrc') + ': ', h('code', null, f))));
  how.append(files);
  const left = h('div', null, valTable(curves));
  if (curves.some(c => c.pol < 0)) left.append(h('p', { class: 'lead', style: 'font-size:12.5px;margin-top:6px' }, t('mag')));
  main.append(h('div', { class: 'below' }, left, how));
}
function renderSum(kind, arg, arg2) {
  if (kind === 'phi') {
    let ds = '35', crit = 'i100';
    const CR = ['i100', 'jump', 'onset', 'i01', 'rd'];
    if (CR.includes(arg)) crit = arg; else { if (['35', '0', 'r', 'b'].includes(arg)) ds = arg; if (CR.includes(arg2)) crit = arg2; }
    if (ds === 'r' && crit === 'rd') crit = 'i100';   /* 接近 0 的量相除没有意义 */
    PHI_CRIT = crit;
    const rows = phiRows(ds, crit), nos = [...new Set(phiRows(ds === 'b' ? '0' : ds, 'i100').map(r => r.g.no))].sort((a, b) => a - b);
    main.append(h('h1', null, ...(crit === 'rd' ? ['dV/dI'] : ['I', h('sub', null, 'c')]), ' – φ', h('small', null, ds === 'r' ? 'Ic(35 mT) ÷ Ic(0 mT)' : ds === 'b' ? 'B = 0 mT, 35 mT' : 'B = ' + ds + ' mT')));
    main.append(h('p', { class: 'lead' }, ds === '35' ? t('phiLead') : ds === '0' ? t('phi0Lead', nos) : ds === 'b' ? t('phiBLead', nos) : t('phiRLead', nos)));
    const dsg = h('div', { class: 'pol' }, h('span', { class: 'polt' }, t('dsT')));
    [['35', 'pp'], ['0', 'pn'], ['b', 'pk'], ['r', 'pb']].forEach(q => { if (q[0] === '35' || byRun.dir0) dsg.append(h('a', { href: '#/sum/phi/' + q[0] + '/' + crit, class: q[1] + (ds === q[0] ? ' on' : '') }, t('ds_' + q[0]))); });
    main.append(dsg);
    const sg = h('div', { class: 'seg' });
    CR.filter(k => !(ds === 'r' && k === 'rd')).forEach(k => sg.append(h('a', { href: '#/sum/phi/' + ds + '/' + k, class: crit === k ? 'on' : '' }, t('c_' + k))));
    const zc = h('input', { type: 'checkbox' }); zc.checked = opts.zero; zc.addEventListener('change', () => { opts.zero = zc.checked; render(true); });
    main.append(h('div', { class: 'bar' }, h('span', null, t('crit')), sg, h('label', { class: 'ck' }, zc, t('zeroY'))));
    if (crit === 'rd') main.append(h('div', { class: 'note' }, t('rdNote')));
    if (!rows.length) { main.append(h('div', { class: 'empty' }, t('noData'))); return; }
    const capQ = x => (crit === 'rd' ? x.replace('Ic', 'dV/dI') : x);
    const tag = crit + '_' + (ds === 'r' ? '35mT_over_0mT' : ds === 'b' ? '0mT_and_35mT' : ds + 'mT');
    main.append(h('div', { class: 'figs phi' }, figcard(figPhi(ds, crit, rows), capQ(t('capXY')), 'Ic_vs_phi_' + tag), figcard(figPolar(ds, crit, rows), t('capPol'), 'Ic_polar_' + tag)));
    const fts = fitsFor(ds, rows);
    if (fts.length) {
      main.append(h('h2', null, t('fitH')));
      fts.forEach(z => {
        const mean = z.ft.a, u = crit === 'rd' ? ' Ω' : ds === 'r' ? '' : ' µA';
        main.append(h('p', { class: 'lead', style: 'margin-bottom:4px' }, t('fitTxt', z.pre ? z.pre + '：' : '', z.ft.n, z.ft.res.toFixed(ds === 'r' || crit === 'rd' ? 3 : 2), u, z.no8, fitText(z.ft, ds)).replace(crit === 'rd' ? /[，、][^，、]*%AMP%/ : '%AMP%', crit === 'rd' ? '' : (z.ft.b / mean * 100).toFixed(0) + '%')));
      });
      main.append(h('div', { class: 'figs phi', style: 'margin-top:10px' }, figcard(figPhi(ds, crit, rows, fts), capQ(t('capXYf')), 'Ic_vs_phi_fit2_' + tag), figcard(figPolar(ds, crit, rows, fts), t('capPolf'), 'Ic_polar_fit2_' + tag)));
    }
    main.append(h('p', { class: 'lead', style: 'margin-top:12px' }, t('posNote')));
  } else if (kind === 'rb3' || kind === 'rb7') {
    const k3 = kind === 'rb3', rows = k3 ? rowsB3() : rowsB7(), hc = hcOf(rows);
    main.append(h('h1', null, 'dV/dI – B', h('small', null, (k3 ? 'No.3' : 'No.7') + ' · 0.5 µA')));
    main.append(h('p', { class: 'lead' }, t(k3 ? 'rbLead3' : 'rbLead7')));
    if (hc && hc.h50) {
      const f0 = x => (x ? x.B.toFixed(0) : '—');
      main.append(h('div', { class: 'note' }, h('b', null, t('rbHc') + '：'), t('rbHcTxt', hc.Rn.toFixed(1), fmtB(hc.Bn), f0(hc.h50), f0(hc.h10), f0(hc.h90), fmtB(hc.h50.lo), fmtB(hc.h50.hi))));
    } else main.append(h('div', { class: 'note' }, t('rbNo')));
    const figs = h('div', { class: 'figs two' });
    if (k3) {
      figs.append(figcard(figRB(rows, [0, 250], [50, 10], false, hc), t('rbFull'), 'dVdI_vs_B_No3_0-240mT'));
      figs.append(figcard(figRB(rows, [0, 130], [20, 10], true), t('rbLow'), 'dVdI_vs_B_No3_0-120mT'));
    } else figs.append(figcard(figRB(rows, [0, 30], [5, 1], true), t('rbFull'), 'dVdI_vs_B_No7_0-29mT'));
    main.append(figs);
    if (k3) {
      main.append(h('p', { class: 'lead', style: 'margin-top:12px' }, t('rbZero')));
      main.append(h('h2', null, t('rbTab')));
      const tb = h('table', { class: 'vals', style: 'max-width:760px' }, h('tr', null, h('th', null, t('rbB')), h('th', null, 'dV/dI'), h('th', null, t('rbSrc'))));
      rows.filter(r => r.c.B > 30 && r.c.an.rd).forEach(r => tb.append(h('tr', null, h('td', null, h('a', { href: hrefCurve(r.c) }, fmtB(r.c.B) + ' mT')),
        h('td', { class: 'num' }, (r.c.an.rd.R < 0 ? MINUS : '') + Math.abs(r.c.an.rd.R).toFixed(r.c.an.rd.R > 3 ? 1 : 2) + ' Ω ', h('small', null, '± ' + r.c.an.rd.se.toFixed(2))),
        h('td', { style: 'white-space:nowrap' }, h('small', null, runBy[r.c.run][lang] + (r.c.pol < 0 ? '（' + MINUS + 'I）' : ''))))));
      main.append(tb);
    }
  } else if (kind === 'b3') {
    main.append(h('h1', null, 'I', h('sub', null, 'c'), ' – B', h('small', null, 'No.3')));
    main.append(h('p', { class: 'lead' }, t('b3Lead')));
    const rows = rowsB3();
    main.append(h('p', { class: 'lead' }, t('clickZoom')));
    main.append(h('div', { class: 'figs two' },
      figcard(figB(rows, [0, 10], [2, 0.5], true), t('fR', 0, 10), 'Ic_vs_B_No3_0-10mT'),
      figcard(figB(rows, [10, 20], [2, 0.5], true), t('fR', 10, 20), 'Ic_vs_B_No3_10-20mT'),
      figcard(figB(rows, [20, 30], [2, 0.5], true), t('fR', 20, 30), 'Ic_vs_B_No3_20-30mT'),
      figcard(figB(rows, [0, 30], [5, 1]), t('f030'), 'Ic_vs_B_No3_0-30mT'),
      figcard(figB(rows, [0, 250], [50, 10]), t('f0240'), 'Ic_vs_B_No3_0-240mT')));
  } else {
    main.append(h('h1', null, 'I', h('sub', null, 'c'), ' – B', h('small', null, 'No.7')));
    main.append(h('p', { class: 'lead' }, t('b7Lead')));
    const rows = rowsB7();
    main.append(h('p', { class: 'lead' }, t('clickZoom')));
    main.append(h('div', { class: 'figs two' },
      figcard(figB(rows, [0, 10], [2, 0.5], true), t('fR', 0, 10), 'Ic_vs_B_No7_0-10mT'),
      figcard(figB(rows, [10, 20], [2, 0.5], true), t('fR', 10, 20), 'Ic_vs_B_No7_10-20mT'),
      figcard(figB(rows, [20, 30], [2, 0.5], true), t('fR', 20, 29), 'Ic_vs_B_No7_20-29mT'),
      figcard(figB(rows, [0, 30], [5, 1]), t('f029'), 'Ic_vs_B_No7_0-29mT')));
  }
}
function renderCmp() {
  main.append(h('h1', null, t('cmp')));
  main.append(h('p', { class: 'lead' }, t('cmpLead')));
  const list = pins.map(k => { const p = k.split('/'); const e = ENT[p[0] + '/' + p[1] + '/' + p[2]]; return e ? e[p[3]] : null; }).filter(Boolean);
  if (!list.length) { main.append(h('div', { class: 'empty' }, t('cmpEmpty'))); return; }
  const pb = h('div', { class: 'pins' });
  list.forEach((c, i) => {
    const g = cfgBy[c.cfg];
    pb.append(h('span', { class: 'pin' }, h('i', { style: 'background:' + CMPCOL[i % CMPCOL.length] }),
      h('a', { href: hrefCurve(c) }, cfgName(g) + ' · ' + fmtB(c.B) + ' mT · ' + (c.pol > 0 ? '+I' : MINUS + 'I') + ' · ' + runBy[c.run][lang]),
      h('button', { onclick: () => { pins = pins.filter(k => k !== pinKey(c)); location.hash = cmpHref(); } }, '×')));
  });
  pb.append(h('button', { class: 'btn', onclick: () => { pins = []; location.hash = cmpHref(); } }, t('clear')));
  main.append(pb);
  main.append(h('div', { class: 'figs two' }, figcard(drawCmp('full', list), t('capFull'), 'IV_compare'), figcard(drawCmp('low', list), t('capLow'), 'IV_compare_low')));
}

/* ------------------------------------------------------------------ router */
let curIV = null, lastCfg = null, backTo = null;
const routeLabel = r => () => r[0] === 'sum' ? t(r[1] === 'phi' ? (r[2] === '0' ? 'sumPhi0' : r[2] === 'r' ? 'sumPhiR' : r[2] === 'b' ? 'sumPhiB' : 'sumPhi') : r[1] === 'b3' ? 'sumB3' : r[1] === 'rb3' ? 'sumRB3' : r[1] === 'rb7' ? 'sumRB7' : 'sumB7') : r[0] === 'series' ? t('s_' + r[1]) : r[0] === 'cmp' ? t('cmp') : t('home');
function parse() { return decodeURIComponent(location.hash.replace(/^#\/?/, '')).split('/'); }
function render(keep) {
  const r = parse();
  const y = window.scrollY;
  curIV = null;
  if (closeZoom) closeZoom();
  if (r[0] !== 'iv' && r[0] !== 'cfg') backTo = { hash: (r[0] === 'sum' || r[0] === 'series' || r[0] === 'cmp') ? location.hash : '#/', label: routeLabel(r.slice()) };
  main.innerHTML = '';
  document.documentElement.lang = lang;
  document.querySelectorAll('.lang button').forEach(b => b.classList.toggle('on', b.dataset.lang === lang));
  if (r[0] === 'cmp' && r[1] !== undefined) pins = r.slice(1).join('/').split(',').filter(Boolean).map(k => k.replace(/~/g, '/'));
  try { localStorage.setItem('flower_pins', JSON.stringify(pins)); } catch (e) {}
  const cl = document.getElementById('cmpLink'); cl.textContent = pins.length ? t('cmpN', pins.length) : ''; cl.setAttribute('href', cmpHref());
  if (r[0] === 'cfg' && cfgBy[r[1]]) { location.replace(href(firstEntry(r[1]))); return; }
  if (r[0] === 'iv') renderIV(r[1], r[2], r[3], r[4]);
  else if (r[0] === 'series') renderSeries(r[1]);
  else if (r[0] === 'sum') renderSum(r[1], r[2], r[3]);
  else if (r[0] === 'cmp') renderCmp();
  else { r[0] = ''; renderHome(); }
  renderSide(r);
  const sameCfg = curIV && lastCfg === curIV.g.id;
  lastCfg = curIV ? curIV.g.id : null;
  window.scrollTo(0, (keep || sameCfg) ? y : 0);
  document.body.classList.remove('menu');
}
window.addEventListener('hashchange', () => render(false));
document.querySelectorAll('.lang button').forEach(b => b.addEventListener('click', () => { lang = b.dataset.lang; try { localStorage.setItem('flower_lang', lang); } catch (e) {} render(true); }));
document.getElementById('menuBtn').addEventListener('click', () => document.body.classList.toggle('menu'));
window.addEventListener('keydown', ev => {
  if (ev.key === 'Escape' && closeZoom) { closeZoom(); return; }
  if (closeZoom) return;
  if (!curIV || ev.metaKey || ev.ctrlKey || ev.altKey || /INPUT|TEXTAREA|SELECT/.test(ev.target.tagName)) return;
  const { g, e, pol } = curIV;
  const keepPol = x => (pol === 'b' ? (x.p && x.n ? 'b' : null) : x[pol] ? pol : null);
  if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') {
    const list = byCfg[g.id][e.run], i = list.indexOf(e) + (ev.key === 'ArrowRight' ? 1 : -1);
    if (i >= 0 && i < list.length) { location.hash = href(list[i], keepPol(list[i])); ev.preventDefault(); }
  } else if (ev.key === 'ArrowUp' || ev.key === 'ArrowDown') {
    const i = D.cfgs.indexOf(g) + (ev.key === 'ArrowDown' ? 1 : -1);
    if (i < 0 || i >= D.cfgs.length) return;
    const g2 = D.cfgs[i], l2 = byCfg[g2.id][e.run];
    let e2 = l2 ? l2.reduce((a, x) => (Math.abs(x.B - e.B) < Math.abs(a.B - e.B) ? x : a), l2[0]) : firstEntry(g2.id);
    location.hash = href(e2, keepPol(e2)); ev.preventDefault();
  }
});
render(false);
})();
