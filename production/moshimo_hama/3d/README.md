# 浜松 v3 の 3D 場面（クラウドで先に組んだもの）
- `hama.js`：12章・85行・88カット。`export default {rows, sets, setup, anim}`。scene_3d.html に import して MODS に足す。util.js の `at, seq, stage, pop, hideAt, person, desk, roomBox, car, bar, barSet, roadX, roadZ` を使う。
- `hama_parts.js`：新しい部品（海・波・砂丘・物差し・水そう・模型の地図・旗・海の底の断面・避難タワー・丘・堤・足もとの点線・冊子）。
- `hama_coast.js`：海岸線（Natural Earth、公有）。
- `hama_telop.js`：画面に貼る字。`TEL`＝決まった位置の字、`GAUGE`＝左上の計器「地震から m:ss」、`LAB`＝旗・物差しのそばの字（その行はカメラが止まっている。`anchor` を投影して画面の位置を1回だけ決め、あとは動かさない）。
- 時刻は全部、声の行 id（h01_01〜h12_04）の `K.R / K.RE / K.Rf` から決まる。声ができたら s3d.json の rows を入れるだけ。
- クイズ h05_04 は、読み終わりのあとに3秒の間を入れる。下の字幕は出さない。
- Mac で確かめること：本物の K の人形で、しゃがむ形（`crouch`）の手が頭に来るか／雲と空の明るさ／箱庭の名前が hc・he・hw・hs・hn・hg・hl・ht・hr・hy・hp で、ほかの回とぶつからないか。
