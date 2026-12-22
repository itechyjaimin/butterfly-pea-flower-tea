# Natural by Ridyham — Butterfly Pea Flower Tea

A modern, single-page, 3D animated product landing page for **Natural by Ridyham – Butterfly Pea Flower Tea (100g)**, built with clean HTML5, CSS3, and vanilla JavaScript and ready for **GitHub Pages** static hosting.

## Highlights

- **Interactive 3D Pouch Showcase:** Smooth mouse-tilt parallax with specular light sheen, click-to-flip, keyboard support, and Front/Back toggle controls displaying both packaging mockups.
- **Botanical Palette & Atmosphere:** Royal blue (`#2D3A8C`), soft lavender watercolor wash (`#E6E4F2`), crisp white (`#FFFFFF`), dark charcoal (`#1F2430`), and gently floating ambient petals.
- **Scroll Animations:** IntersectionObserver-powered fade, lift, and 3D tilt-in reveals plus subtle hero background parallax.
- **Product Sections:**
  1. Hero with interactive 3D front/back pouch and direct WhatsApp CTA
  2. Animated product benefit cards (6 key pros)
  3. Interactive 5-step brewing timeline with dynamic steep preview
  4. Glassmorphism product information & nutrition specs card
  5. Quick WhatsApp enquiry form (pre-fills `+91 9898583789`), email, website links, and floating WhatsApp button
- **Accessible & Responsive:** Mobile-friendly layout, semantic HTML, ARIA attributes, and full `prefers-reduced-motion` support.

## Project Structure

```text
butterfly-pea-flower-tea/
├── assets/
│   ├── fonts/
│   │   ├── ArgentumSans-VF.ttf
│   │   ├── BlandfordFree.ttf
│   │   ├── ComicBold.ttf
│   │   └── LullabiesText.ttf
│   ├── back-mockup.jpg
│   ├── front-mockup.jpg
│   └── logo.png
├── .gitignore
├── index.html
├── README.md
├── script.js
└── styles.css
```

## Product Details

- **Brand:** Natural by Ridyham (*Certified Organic*)
- **Ingredients:** 100% Butterfly Pea Flower
- **Net Weight:** 100g (Plastic-Free Pouch)
- **Best Before:** 18 months from the date of manufacturing
- **FSSAI Lic. No.:** `10725994000111`
- **Packed & Marketed By:** Ridyham Global Solutions
- **Contact:** `+91 98985 83789` | `info@ridyhamglobalsolutions.com` | `ridyhamglobalsolutions@gmail.com`
- **Website:** [www.ridyhamglobalsolutions.com](https://www.ridyhamglobalsolutions.com)

## Local Preview

Open `index.html` directly in your browser, or serve the folder locally:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Deploy to GitHub Pages

1. Create a public GitHub repository named `butterfly-pea-flower-tea`.
2. Push this project to the `main` branch:
   ```bash
   git remote add origin https://github.com/<YOUR-USERNAME>/butterfly-pea-flower-tea.git
   git branch -M main
   git push -u origin main
   ```
3. On GitHub, go to **Settings → Pages**.
4. Under **Build and deployment**, select **Deploy from a branch**, choose **`main`** and **`/ (root)`**, then click **Save**.
5. Your live site will be available at:
   `https://<YOUR-USERNAME>.github.io/butterfly-pea-flower-tea/`
