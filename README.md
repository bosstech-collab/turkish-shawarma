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
- `film/` front ka scroll wala camera shot (d = desktop, p = phone)
- `js/live3d.js` zinda 3D shawarma (Three.js), `js/cursor.js` sauce wala cursor. Shawarma jahan rukna chahiye wahan `data-spot` lagta hai
- `img/shawarma.bin` 3D model
- `js/live.js` har section ki live animation (bhaap, chingariyan, chalti patti)
- `seq/` ghoomte spit aur wrap ke 3D frames

## GitHub aur Vercel
Animation ke frames `frames/*.tgz` mein band hain. Vercel build ke waqt unhein khud kholta hai (`vercel.json`).
