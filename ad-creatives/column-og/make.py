"""コラムのサムネ（1200x630）を作る。調査室の og.png と同じ作り。"""
import subprocess, pathlib, sys  # 引数に slug を渡すと、その1枚だけ作る
here = pathlib.Path(__file__).parent
lab = (here / "../../public/lab").resolve()
out_dir = (here / "../../public/column").resolve(); out_dir.mkdir(exist_ok=True)
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
items = [
  ("ai-training-cost-subsidy", 'AI研修の<mark>費用相場</mark>と、<br>使える助成金', "公式サイトの料金を、8社分確かめました"),
  ("instagram-agency-cost", 'インスタ運用代行の<br><mark>料金相場</mark>', "公式サイトの料金を、19社分確かめました"),
  ("index", 'よく聞かれる質問に、<br><mark>数字と出典</mark>で答える', "AI研修・インスタ運用代行・チラシ・採用サイト"),
  ("ai-training-subsidy", 'AI研修に使える<br><mark>助成金</mark>と条件', "制度の選び方・申請の流れ・対象外になる例"),
  ("flyer-design-cost", 'チラシ作成の<br><mark>料金相場</mark>', "公式サイトの料金を、13社分確かめました"),
  ("recruit-site-company", '採用サイトの<br><mark>制作会社の選び方</mark>', "比べる7つの点と、料金の目安"),
  ("what-is-ai-advisor", '<mark>AI顧問</mark>とは？', "できること・料金の相場・研修との違い<br>（11社の公式料金から）"),
  ("ai-rules-before-use", 'AIを使う前に<br><mark>決めておく5つのこと</mark>', "デジタル庁のガイドブックを、中小企業向けに"),
]
css = """
*{margin:0;box-sizing:border-box}
html,body{width:1200px;height:630px;overflow:hidden}
body{font-family:'Noto Sans JP',sans-serif;background:#f5f0e3;color:#102748;position:relative}
.dots{position:absolute;inset:0 0 130px 0;background-image:radial-gradient(#b7c6ca 1.6px,transparent 1.8px);background-size:30px 30px}
.band{position:absolute;left:0;right:0;bottom:0;height:130px;background:#dae6f1;border-top:3px solid #a4b8cc;display:flex;align-items:center;padding:0 76px;font-weight:700;font-size:26px;color:#3d5878}
.brand{position:absolute;left:76px;top:88px;display:flex;align-items:center;gap:22px}
.logo{font-family:'Montserrat',sans-serif;font-weight:900;font-size:56px;letter-spacing:-1px}
.logo b{color:#1a66ff}
.tag{background:#102748;color:#fff;font-weight:700;font-size:30px;padding:10px 20px;border-radius:8px}
h1{position:absolute;left:76px;top:190px;font-weight:900;font-size:60px;line-height:1.3;white-space:nowrap}
h1.one{font-size:76px;top:200px}
mark{background:linear-gradient(transparent 62%,#ffd25a 62%);color:inherit}
p{position:absolute;left:78px;font-weight:700;font-size:27px;line-height:1.45;color:#3d5878;white-space:nowrap}
.chara{position:absolute;bottom:150px;height:290px}
.r{right:255px}.t{right:40px;height:265px}
"""
for slug, title, sub in items:
    if sys.argv[1:] and slug not in sys.argv[1:]: continue
    one = "one" if "<br>" not in title else ""
    ptop = 378 if not one else 330
    html = f"""<!doctype html><html lang="ja"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@700;900&family=Montserrat:wght@900&display=block" rel="stylesheet">
<style>{css}</style></head><body><div class="dots"></div>
<div class="brand"><span class="logo">S<b>AI</b>MON</span><span class="tag">調査室のコラム</span></div>
<h1 class="{one}">{title}</h1><p style="top:{ptop}px">{sub}</p>
<img class="chara r" src="file://{lab}/rhino.webp"><img class="chara t" src="file://{lab}/tiger.webp">
<div class="band">sai-mon.co.jp/column</div></body></html>"""
    f = here / f"{slug}.html"; f.write_text(html, encoding="utf-8")
    png = out_dir / f"{slug}-og.png"
    subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files",
        "--window-size=1200,630", "--virtual-time-budget=8000", f"--screenshot={png}", f"file://{f}"],
        check=True, capture_output=True)
    print(png)
