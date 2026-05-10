# Neon Dash Arena (PlayCanvas 2D)

Bu proje, PlayCanvas kullanilarak Vite uzerinde olusturulmus hizli bir 2D arena oyunudur.

## Oynanis

- Oyuncu: mavi kutu
- Hareket: `WASD` veya yon tuslari
- Hedef: altin orb'lari toplayarak skor yapmak
- Tehlike: hareketli dusman orb'larina carpmadan hayatta kalmak
- Sure: 60 saniye (orb topladikca +3 saniye, en fazla 60)

## Ana Menu

- `Start`: Oyunu baslatir
- `Game Shop`: Karakterleri merkezi `characters/` klasorunden yukleme panelini acar
- `Settings`: Oyuncu hizi ayarini degistirir
- `Exit`: Oyunu durdurup ana menuye doner

## Karakter Klasor Yapisi

1. Tum karakter varliklari `public/characters/` altindan yonetilir.
2. Kahramanlar: `public/characters/heroes/<karakter-id>/`
3. Villainlar: `public/characters/villains/<karakter-id>/`
4. Ornek: `public/characters/heroes/spiderman/spiderman.glb`

## Karakter Yonetimi

1. Karakter catalog dosyasi: `src/characters.js`
2. Varsayilan preview karakteri `src/main.js` icindeki `DEFAULT_PREVIEW_CHARACTER` ile secilir.
3. Preview modunda model bu catalog uzerinden yuklenir.

## Komutlar

- Gelistirme sunucusu: `npm run dev`
- Uretim derlemesi: `npm run build`
- Uretim onizleme: `npm run preview`

## Teknolojiler

- PlayCanvas
- Vite
- JavaScript (ES Modules)
