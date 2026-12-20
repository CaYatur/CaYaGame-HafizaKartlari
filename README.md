# Hafıza Kartları · Memory Cards

![Hafıza Kartları](assets/cover.png)

[Türkçe](#türkçe) · [English](#english) · Oyuncu tanıtımı: [ABOUT.tr.md](ABOUT.tr.md) · [ABOUT.en.md](ABOUT.en.md)

## Türkçe

[game.cayadev.com](https://game.cayadev.com) için bir hafıza oyunu. Saf HTML, CSS ve JavaScript; derleme adımı ve bağımlılık yok. [CaYaGame SDK](https://game.cayadev.com/tr/docs#sdk) ile oyuncu adı ve fotoğrafı, Türkçe ve İngilizce, bulut kayıt, skor tabloları, başarımlar ve çevrimiçi odalar.

### Neler var

- **Kampanya:** 6 bölüm × 6 seviye, 108 yıldız. Bölümler: İlk Adımlar (büyüyen ızgaralar, başta ezber), Saatle Yarış (süre, kum saati, kar tanesi), Karışık Masa (hatada karışma, sıra kayması, dönen masa), Özel Kartlar (göz, joker, bomba, kilit ve anahtar), Üçlüler (aynı karttan üç tane), Usta (hepsi bir arada).
- **Yıldızlar:** hedef hamle sayısına göre; süreli seviyelerde süre neredeyse bittiyse en çok iki yıldız. Art arda eşleşmeler kombo puanı verir, hatasız oyun ödül alır.
- **Günlük bulmaca:** tarih tohumlu tahta, herkes için aynı; günde bir kez sayılır, seri tutulur.
- **Serbest oyun:** 3×4'ten 6×6'ya ızgara, çift ya da üçlü, tema, süre, karışma, kayma, dönme ve özel kartlar seçilir.
- **Birlikte oyna:** aynı cihazda 2-4 kişi ya da çevrimiçi oda (sitenin lobisi: oda kur, koda katıl, davet bağlantısı, sohbet).
- **Görünüm:** 90 elle çizilmiş SVG ikon (5 tema), 5 kart arkası (yıldızlarla açılır), 3B kart çevirme, parçacık efektleri, WebAudio ile üretilen sesler (ses dosyası yok).
- **Erişilebilirlik:** klavyeyle oynanır (oklar, Enter/boşluk, Esc), her kartın ekran okuyucu etiketi var, `prefers-reduced-motion` ve ayarlarda "azaltılmış hareket", Şekiller temasında renk + desen + biçim birlikte ayırt edilir.

### Yerelde çalıştırma

Oyun `fetch` ile dil dosyalarını okuduğu için bir yerel sunucuyla açın:

```bash
python3 -m http.server 8080
# ya da: npx serve .
```

Sonra `http://localhost:8080`. Dil denemek için `?lang=en`.

SDK yükleme sırası (`index.html`): önce sitenin `/sdk/v1/cayagame.js` adresi, yoksa `https://game.cayadev.com/sdk/v1/cayagame.js`, o da yoksa oyunun içindeki küçük yedek `js/sdk-lite.js`. Asıl SDK yüklenince tek başına kipte çalışır (misafir oyuncu, tarayıcıda kayıt, aynı tarayıcının sekmeleri arasında deneme odası). Yedekte çevrimiçi oda yoktur.

### Çevrimiçi oyun nasıl çalışır

Odayı kuran oyuncunun tarayıcısı desteyi tutar (`js/online.js`). Diğer oyuncular yalnız açık kartların sembollerini görür; kart çevirme isteğini kurucuya yollar, kurucu sırayı ve kuralları denetleyip oda durumunu (`hk` anahtarı) herkese yayar. Kurucu oyun sırasında ayrılırsa deste onunla gider; odadakiler lobiye döner ve yeni oyun başlatabilir.

### Dosyalar

| Yol | Ne |
| --- | --- |
| `cayagame.json` | game.cayadev.com tanım dosyası |
| `index.html`, `css/style.css` | sayfa ve görünüm |
| `js/engine.js` | oyun motoru: deste, eşleşme, mekanikler, puan, yıldız (ekrandan bağımsız) |
| `js/levels.js` | kampanya bölümleri, günlük bulmaca, serbest oyun ayarları |
| `js/icons.js` | tema ikonları, özel kartlar, kart arkaları (SVG) |
| `js/board.js`, `js/fx.js`, `js/audio.js` | tahta, parçacık efektleri, sesler |
| `js/online.js` | çevrimiçi oyunun kurucu tarafı |
| `js/app.js` | ekranlar ve SDK bağlantısı |
| `js/sdk-lite.js` | SDK yüklenemezse küçük yedek |
| `locales/tr.json`, `locales/en.json` | metinler |
| `tools/make_images.py`, `tools/svgcairo.py` | simge, kapak ve profil resmini oyunun kendi ikonlarıyla çizer |

### Test

```bash
npm test
```

Motor, seviyeler (36 kampanya seviyesinin hepsi kurulur ve çözülür), 2 yıllık günlük bulmaca takvimi, serbest oyun seçenekleri, çevrimiçi kurucu mantığı, dil dosyaları, ikonların SVG geçerliliği ve `cayagame.json` denetlenir. `cayagame.json`'u sitenin kendi denetleyicisiyle doğrulamak için GameCaYaDev-System deposu bu deponun yanında olmalı ya da yolu verilmeli: `CAYAGAME_SYSTEM=/yol/GameCaYaDev-System npm test`.

Tarayıcısız duman testi: `npm run test:smoke`. Oyunu küçük bir sahte DOM'da sitenin gerçek SDK'sıyla (tek başına kip) açar, ekranları gezer, bir kampanya seviyesini, günlük bulmacayı, serbest oyunu ve aynı cihazda 3 kişilik oyunu oynar, sonra iki "sekme" arasında çevrimiçi bir oyunu baştan sona oynatır. Görünüm (CSS, animasyon) bu testte denenmez.

Görseller: `python3 tools/make_images.py` (Node.js, Pillow ve sistemde libcairo gerekir).

### Siteye eklemek

Yönetim paneli → **Oyun ekle** → `CaYatur/CaYaGame-HafizaKartlari` → **Denetle** → **İçe aktar** → **Dene** → **Yayımla**.

### Lisans

Kod ve görseller [MIT](LICENSE). Yazı tipi Geist (Vercel), SIL Open Font License 1.1: `assets/fonts/OFL-Geist.txt`.

## English

A memory game for [game.cayadev.com](https://game.cayadev.com). Plain HTML, CSS and JavaScript with no build step and no dependencies. It uses the [CaYaGame SDK](https://game.cayadev.com/en/docs#sdk) for player name and photo, Turkish and English, cloud saves, leaderboards, achievements and online rooms.

### What's inside

- **Campaign:** 6 chapters × 6 levels, 108 stars. Chapters: First Steps (growing grids, memorize at the start), Against the Clock (timer, hourglass, snowflake), Shuffled Table (shuffle on mistakes, sliding rows, turning table), Special Cards (eye, joker, bomb, lock and key), Triples (three of a kind), Master (everything at once).
- **Stars:** based on a target move count; on timed levels you get at most two stars if the clock nearly ran out. Matches in a row give combo points and a flawless game earns a bonus.
- **Daily puzzle:** a date-seeded board that is the same for everyone; it counts once a day and keeps a streak.
- **Free play:** grids from 3×4 to 6×6, pairs or triples, theme, timer, shuffling, sliding, turning and special cards.
- **Play together:** 2-4 players on one device or in an online room (the site's lobby: create a room, join by code, invite link, chat).
- **Look and feel:** 90 hand-drawn SVG icons (5 themes), 5 card backs unlocked with stars, 3D card flips, particle effects and sounds generated with WebAudio (no audio files).
- **Accessibility:** playable with the keyboard (arrows, Enter/Space, Esc), every card has a screen reader label, `prefers-reduced-motion` and a "reduced motion" setting, and the Shapes theme tells cards apart by colour, pattern and shape together.

### Running locally

The game reads its language files with `fetch`, so open it through a local server:

```bash
python3 -m http.server 8080
# or: npx serve .
```

Then go to `http://localhost:8080`. Add `?lang=en` to try another language.

SDK loading order (`index.html`): the site's `/sdk/v1/cayagame.js` first, then `https://game.cayadev.com/sdk/v1/cayagame.js`, then the small built-in fallback `js/sdk-lite.js`. With the real SDK the game runs in standalone mode (guest player, browser saves, a test room between tabs of the same browser). The fallback has no online rooms.

### How online play works

The browser of the player who created the room holds the deck (`js/online.js`). Other players only see the symbols of face-up cards; they send flip requests to the host, who checks turns and rules and broadcasts the room state (the `hk` key) to everyone. If the host leaves mid-game the deck leaves with them; the others return to the lobby and can start a new game.

### Files

| Path | What |
| --- | --- |
| `cayagame.json` | game.cayadev.com manifest |
| `index.html`, `css/style.css` | page and styles |
| `js/engine.js` | game engine: deck, matching, mechanics, score, stars (UI independent) |
| `js/levels.js` | campaign chapters, daily puzzle, free play settings |
| `js/icons.js` | theme icons, special cards, card backs (SVG) |
| `js/board.js`, `js/fx.js`, `js/audio.js` | board, particle effects, sounds |
| `js/online.js` | host side of online play |
| `js/app.js` | screens and SDK wiring |
| `js/sdk-lite.js` | small fallback when the SDK can't load |
| `locales/tr.json`, `locales/en.json` | texts |
| `tools/make_images.py`, `tools/svgcairo.py` | draw the icon, cover and avatar from the game's own icons |

### Tests

```bash
npm test
```

Covers the engine, levels (all 36 campaign levels are built and solved), two years of daily puzzles, free play options, the online host logic, language files, SVG validity of the icons and `cayagame.json`. To check `cayagame.json` with the site's own validator, keep the GameCaYaDev-System repository next to this one or pass its path: `CAYAGAME_SYSTEM=/path/GameCaYaDev-System npm test`.

Browserless smoke test: `npm run test:smoke`. It opens the game in a tiny fake DOM with the site's real SDK (standalone mode), walks through the screens, plays a campaign level, the daily puzzle, free play and a 3-player same-device game, then plays a full online game between two "tabs". Visuals (CSS, animation) are not checked by this test.

Images: `python3 tools/make_images.py` (needs Node.js, Pillow and libcairo on the system).

### Adding it to the site

Admin panel → **Add game** → `CaYatur/CaYaGame-HafizaKartlari` → **Check** → **Import** → **Try** → **Publish**.

### License

Code and artwork are [MIT](LICENSE). The Geist typeface (Vercel) is under the SIL Open Font License 1.1: `assets/fonts/OFL-Geist.txt`.
