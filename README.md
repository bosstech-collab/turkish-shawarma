# Turkish Shawarma website

Open `index.html` through any web host (Netlify, Vercel, cPanel, Hostinger). No build step.

## Apni details kahan dalni hain
Sab kuch ek file mein hai: `js/data.js`. Jahan `null` likha hai wahan asli maloomat likhein, placeholder khud hat jayega.

| Cheez | data.js mein |
|---|---|
| Phone, WhatsApp, email, social links | `phone`, `whatsapp`, `email`, `instagram`, `facebook`, `tiktok` |
| Address, Google Maps link, timings | `address`, `mapLink`, `hours` |
| Currency aur prices | `currency`, har dish aur deal ka `price` |
| Dishes add ya remove | `menu`, `categories`, `deals` |
| Pickup, dine in, delivery | `orderTypes` |
| Asli customer reviews | `reviews` |
| FAQ ke jawab | `faq` |
| Restaurant ki kahani | `story` |

WhatsApp number daalte hi "Send on WhatsApp" button chalu ho jata hai.

## Apni photos
`img/` folder mein usi naam se photo replace karein (misal: `plate.jpg`). Menu photos square 900x900, combos 1200x900.

## Files
- `index.html` page ka structure
- `css/styles.css` rang, fonts, layout (brand colours sab se upar)
- `js/shop.js` menu aur ordering, `js/motion.js` animations (GSAP, ScrollTrigger, Lenis)
- `img/hero-loop.bin` aur `img/hero-loop-phone.bin` pehli screen ki video (asal mein MP4 hain, sirf naam .bin hai)
- `film/` scroll wala camera shot (g = desktop, h = phone)
- `js/live3d.js` har jagah saath chalne wala 3D shawarma (Blender ke frames), `js/cursor.js` sauce wala cursor. Shawarma jahan rukna chahiye wahan `data-spot` lagta hai
- `seq/t*.webp` (chakkar) aur `seq/b*.webp` (banna) travelling shawarma ke frames
- `css/theme.css` rang aur main page ka style. Teen sauce ke rang file ke shuru mein hain
- `js/sauce.js` main page par sauce chunna, `img/ring/` sauce ke ring aur urte tukre
- `js/live.js` har section ki live animation (bhaap, chingariyan, chalti patti)
- `seq/` ghoomte spit aur wrap ke 3D frames

## GitHub aur Vercel
Animation ke frames `frames/*.tgz` mein band hain. Vercel build ke waqt unhein khud kholta hai (`vercel.json`).
