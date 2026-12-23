#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""flower Ta1.6Te (36 電極) : 原始 csv → 分类保存的 csv + 网站用的 data.js

用法:  python3 build.py            (放在 36/flower-viewer/ 里，自动读上一级文件夹)
       python3 build.py --root /path/to/36

做的事:
  1. 读 `方向依存性/35mT/`、`方向依存性/0mT/` 和 `Flower/Flower_261220/` 里的全部 I–V
  2. 一个文件里有多个磁场的，按磁场拆开；正负电流拆开
  3. 每条 I–V 算 Ic（立ち上がり 3σ、拟合直线 + 0.1 µV、1/5/10/100 µV、最初のジャンプ），方法和 Notion 的页面相同
  4. 按「电极配置 / 磁场」分类写到 data/ ，并生成 data.js（网站直接读）
原始文件不做任何改动。
"""
import os, re, sys, json, glob, shutil
import numpy as np
import pandas as pd

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
if '--root' in sys.argv:
    ROOT = sys.argv[sys.argv.index('--root') + 1]
DIR35 = os.path.join(ROOT, '方向依存性', '35mT')
if not os.path.isdir(DIR35):
    DIR35 = os.path.join(ROOT, 'direction at 35mT')        # 以前的文件夹名
DIR0 = os.path.join(ROOT, '方向依存性', '0mT')
REL35 = '方向依存性/35mT/'
FL = os.path.join(ROOT, 'Flower', 'Flower_261220')
OUT = os.path.join(HERE, 'data')

# ---------------------------------------------------------------- 电极的角度
# Box 番号 → 圆周上的角度 (deg)。由配線表和电流方向 φ 算出（和 Notion 图 7 相同）。
# 没有和样品照片核对过（可能有旋转 / 镜像的差别）。
POS = {22: 357, 23: 347, 24: 337, 25: 327, 26: 317, 32: 267, 33: 257, 36: 227, 37: 217, 38: 207,
       39: 197, 40: 187, 1: 177, 2: 167, 3: 157, 5: 137, 7: 127, 8: 117, 21: 107, 11: 97, 12: 87,
       14: 67, 15: 57, 16: 47, 18: 37, 19: 27, 20: 17}


def phi_of(ip, im):
    a, b = np.radians(POS[ip]), np.radians(POS[im])
    return int(round(np.degrees(np.arctan2(np.sin(b) - np.sin(a), np.cos(b) - np.cos(a))) % 360))


# ---------------------------------------------------------------- Ic 的算法（与 Notion 相同）
NWIN, NKEEP, IMIN = 15, 3, 1.0   # 立ち上がり: 前 15 点拟合直线, 连续 3 点超过阈值


def onset3s(I, V, nwin=NWIN, nkeep=NKEEP, imin=IMIN):
    """立ち上がり: 用前面 nwin 个点拟合直线；后面 nkeep 个点都比直线高 3σ（至少 0.1 µV）
    的第一个位置。返回仍在直线上的最后一个电流。"""
    for j in range(nwin, len(I) - nkeep):
        if I[j] < imin:
            continue
        x, y = I[j - nwin:j], V[j - nwin:j]
        c = np.polyfit(x, y, 1)
        s = (y - np.polyval(c, x)).std()
        thr = max(3 * s, 0.1)
        if (V[j:j + nkeep] - np.polyval(c, I[j:j + nkeep]) > thr).all():
            return dict(I=float(I[j - 1]), j=int(j), c0=float(c[1]), c1=float(c[0]), sig=float(s), thr=float(thr),
                        x0=float(x[0]), x1=float(x[-1]))
    return None


def cross(I, Vc, v):
    """电压第一次超过 v 的位置，在相邻两点之间线性内插"""
    w = np.where(Vc > v)[0]
    if len(w) == 0 or w[0] == 0:
        return None
    j = w[0]
    return float(I[j - 1] + (v - Vc[j - 1]) * (I[j] - I[j - 1]) / (Vc[j] - Vc[j - 1]))


def analyse(I, V, method, B=0.0, s0=0.0):
    """I, V: 已翻成正的上行 (up-sweep) 数据, µA / µV。
    method='dir'  : 基线 = I < 1.5 µA 的点拟合的直线（角度依存性页面的做法）
    method='field': 基线 = 固定斜率 s0 + 低电流点的平均偏移（磁場依存性页面的做法）"""
    r = dict(method=method)
    if method == 'field':
        lo = I < (1.0 if B < 55 else 0.06)
        if lo.sum() == 0:
            lo = np.arange(len(I)) < 1
        off = float(np.mean(V[lo] - s0 * I[lo]))
        slope = float(s0)
    else:
        m = I < 1.5
        if m.sum() >= 4:
            c = np.polyfit(I[m], V[m], 1)
            off, slope = float(c[1]), float(c[0])
        else:
            off, slope = float(V[0]), 0.0
    Vc = V - off - slope * I
    r['off'], r['slope'] = off, slope
    for v in (1, 5, 10, 100):
        r['i%d' % v] = cross(I, Vc, v)
    on = onset3s(I, Vc) if len(I) > NWIN + NKEEP else None
    if on and Vc[on['j'] - 1] > 1.0:
        on = None      # 没有平的部分（高磁场）：拟合直线跟着曲线走，立ち上がり 没有意义，不取
    r['onset'] = on
    # 0.5 µA 附近的 dV/dI：I = 0–1 µA（0.5 ± 0.5 µA）的点对原始电压做直线拟合的斜率 (µV/µA = Ω)
    # 这个范围里不到 3 个点时，用离 0.5 µA 最近的 3 个点（都在 ±1 µA 以内才算）
    r['rd'] = None
    m = np.abs(I - 0.5) <= 0.5 + 1e-6
    if m.sum() < 3 and len(I) >= 3:
        m = np.zeros(len(I), bool); m[np.argsort(np.abs(I - 0.5))[:3]] = True
    if m.sum() >= 3 and np.abs(I[m] - 0.5).max() <= 1.0:
        x, y = I[m], V[m]
        c = np.polyfit(x, y, 1)
        res = y - np.polyval(c, x)
        se = float(np.sqrt((res ** 2).sum() / (len(x) - 2) / ((x - x.mean()) ** 2).sum())) if len(x) > 2 else None
        r['rd'] = dict(R=float(c[0]), c0=float(c[1]), se=se, n=int(m.sum()), x0=float(x.min()), x1=float(x.max()))
    # 0.1 µV（以 立ち上がり 的拟合直线为基准）：数据比拟合直线高出 0.1 µV 的位置，相邻两点之间线性内插
    r['i01'] = None
    if on:
        dev = Vc - (on['c0'] + on['c1'] * I)
        k = on['j']
        while k - 1 > on['j'] - NWIN and dev[k - 1] > 0.1:
            k -= 1
        if dev[k] > 0.1 and dev[k - 1] <= 0.1:
            r['i01'] = dict(I=float(I[k - 1] + (0.1 - dev[k - 1]) * (I[k] - I[k - 1]) / (dev[k] - dev[k - 1])), k=int(k))
    dv, st = np.diff(Vc), np.diff(I)
    big = np.where((dv > 20) & (dv / np.maximum(st, 1e-9) > 200))[0] if len(I) > 1 else []
    r['jumps'] = [[float(I[j + 1]), float(dv[j]), int(j)] for j in big]
    r['rtop'] = float(Vc[-1] / I[-1]) if I[-1] > 0.5 else None
    return r, Vc


# ---------------------------------------------------------------- 文件 → 一条一条的 I–V
def read(f):
    d = pd.read_csv(f)
    return d


def blocks(d):
    """一个文件里连续测了多个磁场时，按「I_calc 连续两个 0」分块"""
    ic = d['I_calc(A)'].values
    z = np.abs(ic) < 1e-12
    b = [0] + [i for i in range(1, len(d)) if z[i] and z[i - 1]] + [len(d)]
    return [(b[i], b[i + 1]) for i in range(len(b) - 1) if b[i + 1] - b[i] >= 2]


def sweeps(Ic):
    """一个块 → 单极性的扫描 (sign, i0, i1)。0 µA 的点两边都带上。"""
    s = np.sign(Ic)
    s[np.abs(Ic) < 1e-9] = 0
    idx = np.where(s != 0)[0]
    out = []
    if len(idx) == 0:
        return out
    cur, a = s[idx[0]], 0
    for i in idx:
        if s[i] != cur:
            out.append((int(cur), a, int(i)))
            a, cur = int(i) - 1, s[i]
    out.append((int(cur), a, len(Ic)))
    return out


CURVES = []     # 每条 = 一个配置 / 一个磁场 / 一个 run / 一个极性
CSVJOBS = {}    # 分类 csv: 相对路径 → DataFrame


def cfg_key(no, ip, im, vp, vm):
    return 'No%02d_I%d-%d_V%d-%d' % (no, ip, im, vp, vm)


def add_block(d, a, b, *, no, wire, B, run, date, src, method, s0=0.0, tag='', aborted=False, note=None):
    if aborted:          # 中途中止的测量不放进网站和分类数据（原始文件不动）
        return []
    ip, im, vp, vm = wire
    ck = cfg_key(no, ip, im, vp, vm)
    blk = d.iloc[a:b]
    Icalc = blk['I_calc(A)'].values * 1e6
    Imeas = blk['I_meas(A)'].values * 1e6
    Vraw = blk['Vdc'].values * 1e6
    flipped = False
    if np.abs(Icalc).max() > 0.5 and np.corrcoef(Icalc, Imeas)[0, 1] < 0:   # I_meas 与设定值符号相反的文件
        Imeas = -Imeas
        flipped = True
    T = float(blk['T_MC(K)'].mean() * 1e3)
    Bmeas = float(np.median(blk['Field(T)'].values) * 1e3)
    csvname = '%s/%s__B%06.2fmT__%s%s.csv' % (ck, ck, B, run, tag)
    made = []
    for sg, i0, i1 in sweeps(Icalc):
        I = sg * Imeas[i0:i1]
        V = sg * Vraw[i0:i1]
        Ic_ = sg * Icalc[i0:i1]
        k = int(np.argmax(Ic_))
        nu = k + 1
        # 上行的最后一点如果离前一点很远（No.7 扫场里 10.7 → 12.6 µA 的那一点），不算进上行
        if k >= 3 and (Ic_[k] - Ic_[k - 1]) > 10 * np.median(np.diff(Ic_[:k])):
            nu = k
        if nu < 2:
            continue
        r, Vc = analyse(I[:nu], V[:nu], method, B, s0)
        cur = dict(id=len(CURVES), cfg=ck, B=round(B, 2), Bmeas=round(Bmeas, 3), run=run, pol=sg, date=date,
                   T=round(T, 1), src=src, csv='data/' + csvname, nu=nu, n=int(len(I)), aborted=bool(aborted),
                   note=dict(zh=(note or ('', ''))[0] + (' I_meas 的符号与设定相反（已翻正）。' if flipped else ''),
                             ja=(note or ('', ''))[1] + (' I_meas の符号が設定と逆（正に直した）。' if flipped else '')),
                   I=[round(float(x), 4) for x in I], V=[round(float(x), 3) for x in V], an=r)
        CURVES.append(cur)
        made.append(cur)
    if made:
        CSVJOBS[csvname] = blk
    return made


def field_blocks(d, step):
    out = []
    for a, b in blocks(d):
        Bm = np.median(d['Field(T)'].values[a:b]) * 1e3
        out.append((a, b, round(round(Bm / step) * step, 2)))
    return out


def main():
    # ---- 1. 零磁场 配置确认 (12/20)
    P1 = os.path.join(FL, '1_zero-field_IV_config-check_261220')
    for fn, no, wire, ab in (
            ('No1_i+40_i-22_V+38_V-24_B000mT_IV-0to2.7uA_ABORTED_261220.csv', 1, (40, 22, 38, 24), True),
            ('No1_i+40_i-22_V+38_V-24_B000mT_IV-bipolar19.4uA_261220.csv', 1, (40, 22, 38, 24), False),
            ('No2_i+39_i-20_V+37_V-22_B000mT_IV-bipolar14.6uA_261220.csv', 2, (39, 20, 37, 22), False),
            ('No2_i+39_i-20_V+40_V-19_B000mT_IV-bipolar19.4uA_261220.csv', 2, (39, 20, 40, 19), False),
            ('No3_i+38_i-19_V+37_V-20_B000mT_IV-bipolar19.4uA_261220.csv', 3, (38, 19, 37, 20), False)):
        d = read(os.path.join(P1, fn))
        add_block(d, 0, len(d), no=no, wire=wire, B=0.0, run='abort' if ab else 'cfg0', date='12/20',
                  src='Flower/Flower_261220/1_zero-field_IV_config-check_261220/' + fn, method='dir', aborted=ab,
                  note=('只测了 15 点就中止（0→2.7 µA）。', '15 点で中止（0→2.7 µA）。') if ab else None)

    # ---- 2. No.3 磁場依存性
    P2 = os.path.join(FL, '2_Ic-vs-field_No3_261220-22')
    W3 = (38, 19, 37, 20)
    pre = 'No3_i+38_i-19_V+37_V-20_'
    rel2 = 'Flower/Flower_261220/2_Ic-vs-field_No3_261220-22/'
    fine = read(os.path.join(P2, pre + 'Bsweep000-030mT_step0.25mT_IV-0to13.6uA_261221-22.csv'))
    fb = field_blocks(fine, 0.25)
    a, b, _ = fb[0]
    I0, V0 = fine['I_meas(A)'].values[a:b] * 1e6, fine['Vdc'].values[a:b] * 1e6
    k = int(np.argmax(I0)); I0, V0 = I0[:k + 1], V0[:k + 1]
    m = (I0 > 1) & (I0 < 9)
    s3 = float(np.polyfit(I0[m], V0[m], 1)[0])       # 电压的偏移斜率 (µV/µA)，零磁场 1–9 µA
    for a, b, B in fb:
        add_block(fine, a, b, no=3, wire=W3, B=B, run='fine', date='12/21–22', src=rel2 + pre + 'Bsweep000-030mT_step0.25mT_IV-0to13.6uA_261221-22.csv', method='field', s0=s3)
    d = read(os.path.join(P2, pre + 'Bsweep020-030mT_step1mT_IV-0to13.6uA_261221.csv'))
    for a, b, B in field_blocks(d, 1.0):
        add_block(d, a, b, no=3, wire=W3, B=B, run='step1', date='12/21', src=rel2 + pre + 'Bsweep020-030mT_step1mT_IV-0to13.6uA_261221.csv', method='field', s0=s3)
    d = read(os.path.join(P2, pre + 'Bsweep000-120mT_step15mT_IV-bipolar19.4uA_261220-21.csv'))
    for a, b, B in field_blocks(d, 15.0):
        ab = (b - a) < 100
        add_block(d, a, b, no=3, wire=W3, B=B, run='abort' if ab else 'step15', date='12/20–21', src=rel2 + pre + 'Bsweep000-120mT_step15mT_IV-bipolar19.4uA_261220-21.csv', method='field', s0=s3,
                  aborted=ab, note=('0–120 mT 扫场末尾的 135 mT：只测到 5.6 µA 就中止。', '0〜120 mT 掃引の最後の 135 mT：5.6 µA で中止。') if ab else None)
    for f in sorted(glob.glob(os.path.join(P2, pre + 'B[0-9][0-9][0-9]mT_*.csv'))):
        fn = os.path.basename(f)
        B = float(re.search(r'_B(\d+)mT', fn).group(1))
        d = read(f)
        add_block(d, 0, len(d), no=3, wire=W3, B=B, run='single', date='12/21', src=rel2 + fn, method='field', s0=s3)

    # ---- 3. 35 mT 方向依存性
    for sub, sg in (('i+', '+'), ('i-', '-')):
        for f in sorted(glob.glob(os.path.join(DIR35, sub, '*.csv'))):
            fn = os.path.basename(f)
            mm = re.match(r'35mT-No(\d+)(?:-\d+)?i\+(\d+)i-(\d+)V\+(\d+)V-(\d+)_(.*)\.csv', fn)
            no = int(mm.group(1)); wire = tuple(int(mm.group(i)) for i in (2, 3, 4, 5))
            dates = mm.group(6).split('_')
            date = '12/' + dates[-1][-2:]
            d = read(f)
            add_block(d, 0, len(d), no=no, wire=wire, B=35.0, run='dir35', date=date, src=REL35 + '%s/%s' % (sub, fn), method='dir', tag='_I' + ('pos' if sg == '+' else 'neg'))
    for fn, no, wire, note in (
            ('35mT-No20i+39i-22V+38V-23_261220_261221_261222_261222.csv', 20, (39, 22, 38, 23), None),
            ('35mT-No21i+40i-20V+1V-19_261220_261221_261222_261222.csv', 21, (40, 20, 1, 19), None),
            ('35mT-No22i_33i-15V_32V-16_merged.csv', 22, (33, 15, 32, 16), ('负电流只测到 −10.4 µA。', '負電流は −10.4 µA までしか測っていない。')),
            ('35mT-No24i+32i-8V+33V-7_261220_261221_261222_261222.csv', 24, (32, 8, 33, 7), None),
            ('35mT-No25i+30i-26V+21V-11_261220_261221_261222_261222.csv', 25, (26, 21, 25, 11),
             ('文件名写的是 i+30 i−26 V+21 V−11；按配線表当作 I 26→21、V 25−11（I–V 与 No.12–14 重合）。要確認。',
              'ファイル名は「i+30 i−26 V+21 V−11」。I–V が No.12〜14 と重なるので、配線表のとおり（I 26→21、V 25−11）として扱った。要確認。'))):
        d = read(os.path.join(DIR35, fn))
        add_block(d, 0, len(d), no=no, wire=wire, B=35.0, run='dir35', date='12/22', src=REL35 + fn, method='dir', note=note)

    # ---- 3b. 0 mT 方向依存性（一个文件里有正负电流）。以后加的文件会自动读进来
    for f in sorted(glob.glob(os.path.join(DIR0, '*.csv'))):
        fn = os.path.basename(f)
        mm = re.match(r'0mT-No(\d+)(?:-\d+)?i[+_](\d+)i[-_](\d+)V[+_](\d+)V[-_](\d+)_(.*)\.csv', fn)
        if not mm:
            print('skipped (file name not understood):', fn)
            continue
        no = int(mm.group(1)); wire = tuple(int(mm.group(i)) for i in (2, 3, 4, 5))
        dd = re.findall(r'26(\d\d)(\d\d)', mm.group(6))
        date = '%s/%s' % dd[-1] if dd else ''
        d = read(f)
        add_block(d, 0, len(d), no=no, wire=wire, B=0.0, run='dir0', date=date, src='方向依存性/0mT/' + fn, method='dir')
    fn = 'No7_i+33_i-14_V+32_V-15_B035mT_IV-0to4.4uA_ABORTED_261222.csv'
    d = read(os.path.join(FL, '3_Ic-vs-direction_35mT_261221-22', fn))
    add_block(d, 0, len(d), no=7, wire=(33, 14, 32, 15), B=35.0, run='abort', date='12/22', src='Flower/Flower_261220/3_Ic-vs-direction_35mT_261221-22/' + fn,
              method='dir', aborted=True, note=('只测了 41 点就中止（0→4.4 µA）。', '41 点で中止（0→4.4 µA）。'))

    # ---- 4. No.7 磁場依存性 (0–29 mT, 0.25 mT 刻み)
    fn = '0-30mT-No7i+33i-14V+32V-15_261220_261221_261222_261222.csv'
    d = read(os.path.join(FL, '4_Ic-vs-field_No7_0-29mT', fn))
    fb = field_blocks(d, 0.25)
    a, b, _ = fb[0]
    I0, V0, C0 = d['I_meas(A)'].values[a:b] * 1e6, d['Vdc'].values[a:b] * 1e6, d['I_calc(A)'].values[a:b] * 1e6
    mk = np.arange(len(I0)) < int(np.argmax(C0))
    m = mk & (I0 > 1) & (I0 < 6)
    s7 = float(np.polyfit(I0[m], V0[m], 1)[0])       # 零磁场 1–6 µA
    for a, b, B in fb:
        ab = (b - a) < 100
        add_block(d, a, b, no=7, wire=(33, 14, 32, 15), B=B, run='abort' if ab else 'fine7', date='12/22–23', src='Flower/Flower_261220/4_Ic-vs-field_No7_0-29mT/' + fn, method='field', s0=s7,
                  aborted=ab, note=('29.25 mT：测到一半停止（33 点）。', '29.25 mT：途中で止まっている（33 点）。') if ab else ('10.7 µA 以上只有 12.6 µA 的 1 点（不用于 Ic）。', '10.7 µA より上は 12.6 µA の 1 点だけ（Ic には使わない）。'))
    return s3, s7


RUNS = [
    dict(id='cfg0', zh='零磁场 I–V（配置确认）', ja='ゼロ磁場 I–V（配線の確認）', when='12/20'),
    dict(id='step15', zh='0–120 mT，每 15 mT（正负电流）', ja='0〜120 mT、15 mT 刻み（正・負の電流）', when='12/20 夜–12/21 朝'),
    dict(id='single', zh='单独的 I–V', ja='個別の I–V', when='12/21'),
    dict(id='step1', zh='20–30 mT，每 1 mT', ja='20〜30 mT、1 mT 刻み', when='12/21 夕方'),
    dict(id='fine', zh='0–30 mT，每 0.25 mT', ja='0〜30 mT、0.25 mT 刻み', when='12/21 夜–12/22 朝'),
    dict(id='dir35', zh='35 mT 方向依存性', ja='35 mT 方向依存性', when='12/21–12/22'),
    dict(id='dir0', zh='0 mT 方向依存性', ja='0 mT 方向依存性', when='12/23'),
    dict(id='fine7', zh='0–29 mT，每 0.25 mT', ja='0〜29 mT、0.25 mT 刻み', when='12/22 夜–12/23 朝'),
]


def finish(s3, s7):
    # ---- 配置
    cfgs = {}
    for c in CURVES:
        ck = c['cfg']
        if ck not in cfgs:
            mm = re.match(r'No(\d+)_I(\d+)-(\d+)_V(\d+)-(\d+)', ck)
            no, ip, im, vp, vm = (int(x) for x in mm.groups())
            d = lambda x, y: min(abs(POS[x] - POS[y]) % 360, 360 - abs(POS[x] - POS[y]) % 360)
            cfgs[ck] = dict(id=ck, no=no, ip=ip, im=im, vp=vp, vm=vm, phi=phi_of(ip, im),
                            opp=bool(d(ip, im) == 180), vfar=int(max(min(d(vp, ip), d(vp, im)), min(d(vm, ip), d(vm, im)))),
                            note=dict(zh='', ja=''))
    # 同一个 No. 有不同 V 电极的，标出来
    for ck, c in cfgs.items():
        same = [x for x in cfgs.values() if x['no'] == c['no']]
        c['variant'] = len(same) > 1
    for c in CURVES:
        if c['cfg'].startswith('No25') and c['note']['zh']:
            cfgs[c['cfg']]['note'] = c['note']
    cfg_list = sorted(cfgs.values(), key=lambda c: (c['no'], c['vp']))

    # ---- 分类 csv
    keep = {os.path.normpath(os.path.join(OUT, rel)) for rel in CSVJOBS} | {os.path.normpath(os.path.join(OUT, 'index_all_IV.csv'))}
    for dp, _, fs in os.walk(OUT):        # 不再需要的旧 csv 删掉
        for fn in fs:
            p = os.path.normpath(os.path.join(dp, fn))
            if p not in keep and fn.endswith('.csv'):
                try:
                    os.remove(p)
                except OSError as e:
                    print('could not delete', p, e)
    for rel, blk in CSVJOBS.items():
        p = os.path.join(OUT, rel)
        os.makedirs(os.path.dirname(p), exist_ok=True)
        blk.to_csv(p, index=False)

    # ---- 一览表
    rows = []
    for c in CURVES:
        g = cfgs[c['cfg']]; an = c['an']
        f = lambda x: '' if x is None else round(x, 3)
        rows.append(dict(config='No.%d' % g['no'], I_plus=g['ip'], I_minus=g['im'], V_plus=g['vp'], V_minus=g['vm'], phi_deg=g['phi'],
                         B_mT=c['B'], run=c['run'], polarity='+' if c['pol'] > 0 else '-', date=c['date'], T_mK=c['T'], n_points=c['n'],
                         aborted='yes' if c['aborted'] else '',
                         Ic_onset_uA=f(an['onset']['I'] if an['onset'] else None), Ic_0p1uV_above_onset_fit_uA=f(an['i01']['I'] if an['i01'] else None), dVdI_at_0p5uA_ohm=f(an['rd']['R'] if an['rd'] else None), dVdI_std_err_ohm=f(an['rd']['se'] if an['rd'] else None), Ic_1uV_uA=f(an['i1']), Ic_5uV_uA=f(an['i5']), Ic_10uV_uA=f(an['i10']),
                         Ic_100uV_uA=f(an['i100']), first_jump_uA=f(an['jumps'][0][0] if an['jumps'] else None),
                         jump_size_uV=f(an['jumps'][0][1] if an['jumps'] else None),
                         baseline_offset_uV=round(an['off'], 3), baseline_slope_uV_per_uA=round(an['slope'], 4),
                         file=c['csv'], source=c['src']))
    pd.DataFrame(rows).to_csv(os.path.join(OUT, 'index_all_IV.csv'), index=False, encoding='utf-8-sig')

    data = dict(pos=POS, cfgs=cfg_list, runs=RUNS, curves=CURVES, s3=round(s3, 4), s7=round(s7, 4),
                params=dict(nwin=NWIN, nkeep=NKEEP, imin=IMIN))
    with open(os.path.join(HERE, 'data.js'), 'w', encoding='utf-8') as f:
        f.write('window.FLOWER=')
        json.dump(data, f, ensure_ascii=False, separators=(',', ':'))
        f.write(';\n')
    print('curves', len(CURVES), 'configs', len(cfg_list), 'csv files', len(CSVJOBS),
          'data.js %.2f MB' % (os.path.getsize(os.path.join(HERE, 'data.js')) / 1e6), 's3 %.4f s7 %.4f' % (s3, s7))


if __name__ == '__main__':
    s3, s7 = main()
    finish(s3, s7)
