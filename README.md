# Natural by Ridyham — Butterfly Pea Flower Tea

A modern, single-page, 3D animated product landing page for **Natural by Ridyham – Butterfly Pea Flower Tea (100g)**, built with clean HTML5, CSS3, self-hosted packaging fonts, optimized WebP assets, static security hardening, and a protected-preview **Master Portal** (`master.html`).

## Final Folder Structure

```text
butterfly-pea-flower-tea/
├── assets/
│   ├── fonts/
│   │   ├── ArgentumSans-VF.ttf
│   │   ├── BlandfordFree.ttf
│   │   ├── ComicBold.ttf
│   │   └── LullabiesText.ttf
│   ├── back-mockup.webp
│   ├── front-mockup.webp
│   └── logo.webp
├── .gitignore
├── index.html
├── master.css
├── master.html
├── master.js
├── README.md
├── script.js
└── styles.css
```

## Security & Performance Notes

- **WebP Images:** All product mockups (`front-mockup.webp`, `back-mockup.webp`) and the brand logo (`logo.webp`) are converted to optimized WebP for fast mobile loading.
- **Static Hardening:** Strict Content Security Policy (`default-src 'self'`), `referrer: strict-origin-when-cross-origin`, `nosniff`, `rel="noopener noreferrer"` on external links, and sanitized/length-limited WhatsApp enquiry inputs.
- **Copy/Paste Deterrents:** Right-click, drag, copy/cut, and common save/source shortcuts are blocked outside form fields (`<input>` / `<textarea>` remain editable for customers).
- **Master Portal (`master.html`):** Includes a client-side SHA-256 salted passphrase gate (default preview passphrase: `Ridyham@2026`), 5-attempt lockout, 30-minute session timeout, and a WhatsApp Order Link Builder.
  > **Important:** GitHub Pages is static-only hosting. A JavaScript login gate protects against casual browsing only—never store real secrets or customer data in static files. For true unbypassable authentication, put **Cloudflare Access (Zero Trust, free tier)** or **Netlify Identity / Supabase Auth** in front of `master.html`.

## Change the Master Passphrase

Run in PowerShell or Terminal and replace `PASS_HASH` inside `master.js`:

```powershell
python -c "import hashlib; print(hashlib.sha256(b'nbr-bpt-2026-v1:YOUR_NEW_PASS').hexdigest())"
```

## Steps to Publish on GitHub Pages

1. Create a new public GitHub repository named **`butterfly-pea-flower-tea`** (do not initialize with README or `.gitignore`).
2. Push this final folder to GitHub from PowerShell:
   ```powershell
   cd "e:\YOUTUBE\Google Antigravity\butterfly-pea-flower-tea"
   git remote add origin https://github.com/<YOUR-USERNAME>/butterfly-pea-flower-tea.git
   git branch -M main
   git push -u origin main
   ```
3. On GitHub, open **Settings → Pages**.
4. Under **Build and deployment**, select **Deploy from a branch**, pick **`main`** and **`/ (root)`**, then click **Save**.
5. Wait 1–2 minutes and verify your live site:
   - Public page: `https://<YOUR-USERNAME>.github.io/butterfly-pea-flower-tea/`
   - Master portal: `https://<YOUR-USERNAME>.github.io/butterfly-pea-flower-tea/master.html`

## Product Details

- **Brand:** Natural by Ridyham (*Certified Organic*)
- **Ingredients:** 100% Butterfly Pea Flower
- **Net Weight:** 100g (Plastic-Free Pouch)
- **Best Before:** 18 months from date of manufacturing
- **FSSAI Lic. No.:** `10725994000111`
- **Packed & Marketed By:** Ridyham Global Solutions
- **Contact:** `+91 98985 83789` | `info@ridyhamglobalsolutions.com` | `ridyhamglobalsolutions@gmail.com`
- **Website:** [www.ridyhamglobalsolutions.com](https://www.ridyhamglobalsolutions.com)
