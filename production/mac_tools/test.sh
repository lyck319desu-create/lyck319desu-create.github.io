set -u; T=$(mktemp -d); R="$T/Downloads"; mkdir -p "$R/3_書類" "$R/L80_地図の素材" "$R/古い箱/中"; touch "$R/.tidy_test"; cd "$R"
echo a>請求書.pdf; echo old>3_書類/請求書.pdf; echo v>旅行.mov; echo s>"すけ_VS11_完成.mp4"; echo i>IMG_1.png; echo z>app.dmg; echo c>x.zip.crdownload; echo n>new.pdf; echo u>使用中.pdf; echo k>L80_地図の素材/a.jpg; echo m>古い箱/中/b; ln -s /etc link
rm "$R/new.pdf"; A=$S/tidy; sed 's/^AGE = .*/AGE = 3/' $A/downloads_tidy.py > $T/t.py; P="python3 $T/t.py"
sleep 4; echo n>new.pdf; exec 9<使用中.pdf
B=$(find . | sort | md5sum)
echo "--- 一覧だけ"; $P --root "$R"; [ "$B" = "$(find . | sort | md5sum)" ] && echo "OK 何も動いていない"
echo "--- 移す"; $P --root "$R" --run; find . | sort; cat 3_書類/請求書.pdf "3_書類/請求書 (2).pdf"
L=$(ls $T/log/*.tsv | grep -v 一覧 | head -1); echo "--- 戻す"; $P --root "$R" --undo "$L"; ls; cat 請求書.pdf
echo "--- 止まる場所"; for x in "" "/" "$HOME" "relative" "/tmp" "$R/link"; do $P --root "$x" --run; echo "code $?"; done; mkdir $T/h; touch $T/h/.tidy_test; mkdir $T/h/u; HOME=$T/h/u $P --root "$T/h" --run; echo "code $?"
