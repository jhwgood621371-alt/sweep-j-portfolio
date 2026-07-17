# Sweep J — DJ Portfolio

Personal brand site for Sweep J, built with Next.js, TypeScript, and Tailwind CSS.

## Development

npm install
npm run dev

## Testing

npm test

## Replacing placeholder content

All copy, links, and data live in `data/site-content.ts`. Edit that file to update
the bio, Spotify/SoundCloud links, tour dates, gallery captions, and contact info.

## Adding real images

Add these files to `public/assets/`:
- `profile.jpg` — hero background photo
- `gallery-1.jpg` through `gallery-4.jpg` — gallery grid photos (or update the
  `gallery` array in `data/site-content.ts` to match your file names)

Until real files are added, these image slots will show as broken-image
placeholders in the browser — this is expected during the placeholder-first
build phase and does not affect `npm run build` or `npm test`.

## Deployment

1. Push this repository to GitHub.
2. Import the repository at https://vercel.com/new.
3. Vercel auto-detects Next.js — no configuration needed. Click Deploy.
4. Optionally connect a custom domain from the Vercel project's Domains settings.
