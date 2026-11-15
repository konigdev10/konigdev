#!/usr/bin/env zsh
# ---------------------------------------------------------------------
# KoniGDeV — Mixage voix-off (prise réelle de KONIGDEV) + vidéo TikTok
#
# Les 5 blocs de voix sont extraits du take brut « voix-off/Voix off.m4a »
# (découpe par silences, coupe-bas 70 Hz, afftdn nr=6, compresseur léger)
# et stockés dans voice/u1..u5.wav :
#
#   u1 = 2,00 s  « Ne scrolle pas. Cinq secondes. »
#   u2 = 4,61 s  « Moi, c'est Esdras, alias KonigDev : développeur full-stack et IA. »
#   u3 = 2,80 s  « Sites web, applis mobiles, automatisations IA. »
#   u4 = 3,39 s  « Réponse sous vingt-quatre heures, et le code reste à toi. »
#   u5 = 2,76 s  « Ton projet mérite du solide. Lien en bio. »
#
# Commande d'extraction d'un bloc (exemple u2) :
#   bin/ffmpeg -y -v error -i voice/user_raw.m4a \
#     -af "atrim=start=3.920476:end=8.528549,asetpts=PTS-STARTPTS,
#         silenceremove=start_periods=1:start_duration=0:start_threshold=-40dB:start_silence=0.04,
#         areverse,silenceremove=start_periods=1:start_duration=0:start_threshold=-40dB:start_silence=0.08,
#         areverse,highpass=f=70,afftdn=nr=6:nf=-45:tn=1,
#         acompressor=threshold=-20dB:ratio=2:attack=10:release=150:makeup=2" \
#     -ar 44100 -ac 1 voice/u2.wav
#
# Prérequis :
#   ~/tmp/tiktok/out/konigdev-tiktok-intro.mp4   (vidéo muette, 20,0 s)
#   ~/tmp/tiktok/voice/u1..u5.wav                (blocs voix nettoyés)
#   ~/tmp/tiktok/bin/ffmpeg                      (ffmpeg statique)
#
# Timeline (SCENES dans scripts/tiktok-intro-render.py) :
#   hook 0,00 → 2,80    | identité 2,80 → 7,90  | work 7,90 → 11,65
#   proof 11,65 → 15,80 | cta 15,80 → 20,00
#
# Décalages voix = début de scène + 0,15 s :
#   150 · 2950 · 8050 · 11800 · 15950 ms
# ---------------------------------------------------------------------
set -euo pipefail

TIKTOK_DIR="${HOME}/tmp/tiktok"
cd "${TIKTOK_DIR}"

bin/ffmpeg -y \
  -i out/konigdev-tiktok-intro.mp4 \
  -i voice/u1.wav -i voice/u2.wav -i voice/u3.wav -i voice/u4.wav -i voice/u5.wav \
  -filter_complex "[
    1:a]adelay=150:all=1[a1];
    2:a]adelay=2950:all=1[a2];
    3:a]adelay=8050:all=1[a3];
    4:a]adelay=11800:all=1[a4];
    5:a]adelay=15950:all=1[a5];
    [a1][a2][a3][a4][a5]amix=inputs=5:duration=longest:normalize=0,
    bass=g=1.0:f=140,
    loudnorm=I=-15:TP=-1.5:LRA=11,
    apad=pad_dur=2,aresample=44100,
    pan=stereo|c0=c0|c1=c0[aout]" \
  -map 0:v -map "[aout]" \
  -c:v copy -c:a aac -b:a 192k -shortest \
  out/konigdev-tiktok-intro-voix.mp4

echo "OK → out/konigdev-tiktok-intro-voix.mp4"

# Régénérer la cover (moment « ESDRAS » chromé posé, t≈4,1 s) :
#   bin/ffmpeg -y -ss 4.1 -i out/konigdev-tiktok-intro-voix.mp4 \
#     -frames:v 1 -q:v 3 out/konigdev-tiktok-cover.jpg
