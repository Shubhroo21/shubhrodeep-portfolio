# AI/ML Personal Portfolio

A minimal, cinematic personal portfolio built with **Next.js**, **TypeScript**, **Tailwind CSS**, **React Three Fiber**, **GSAP ScrollTrigger**, and **Lenis**.

## Edit Your Content

All personal data lives in one file:

- `src/data/portfolio.ts`

Leave any string blank (`""`) or array empty (`[]`) to automatically hide that item or entire section from the page, navigation bar, skill constellation, and command palette (`Ctrl/Cmd + K`).

To enable resume downloads:
1. Drop your PDF at `public/resume/resume.pdf`
2. Set `links.resumePdf: "/resume/resume.pdf"` inside `src/data/portfolio.ts`

## Run Locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Production Build

```bash
npm run build
npm run start
```

## Deploy to Vercel

1. Push this repository to GitHub.
2. Go to [vercel.com/new](https://vercel.com/new) and import the repository.
3. Keep the default **Next.js** framework settings and click **Deploy**.
4. Whenever you update `src/data/portfolio.ts` and push, Vercel automatically rebuilds and publishes the site.
