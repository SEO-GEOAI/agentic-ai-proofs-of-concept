import { titleMarkup, disciplines } from "./branding.mjs";
// Closing slate only. All links are explicit visitor actions.
const links = [
  ["GitHub", "https://github.com/SEO-GEOAI/agentic-ai-proofs-of-concepts",
   '<path fill="currentColor" d="M12 .8a11.5 11.5 0 0 0-3.64 22.4c.57.1.78-.25.78-.55v-2.14c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.02 1.76 2.69 1.25 3.35.96.1-.75.4-1.25.73-1.54-2.56-.29-5.24-1.28-5.24-5.69 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .96-.31 3.16 1.17a11.1 11.1 0 0 1 5.76 0c2.19-1.48 3.16-1.17 3.16-1.17.62 1.58.23 2.75.11 3.04a4.46 4.46 0 0 1 1.18 3.08c0 4.42-2.69 5.4-5.25 5.69.41.35.78 1.06.78 2.14v3.13c0 .3.21.66.79.55A11.5 11.5 0 0 0 12 .8Z"/>'],
  ["Professional Portfolio", "https://barrettrestore.wixsite.com/jonwebsite",
   '<g fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.7" ry="10"/><path d="M2 12h20M4 6.5q8 3 16 0M4 17.5q8-3 16 0"/></g>'],
  ["LinkedIn", "https://www.linkedin.com/in/jon-barrett-129bb9b",
   '<rect x="1" y="1" width="22" height="22" rx="3" fill="currentColor"/><circle cx="6.5" cy="6.6" r="1.95"/><path d="M5 10h3v9H5zm5 0h3v1.3q.95-1.65 3.15-1.65 3.35 0 3.35 4.3V19h-3v-4.6q0-2.05-1.6-2.05T13 14.4V19h-3Z"/>']
];
export function closingCard(src) {
  const card = document.createElement('div');
  card.id = 'closing';
  card.innerHTML = `
    <div class="signature">
      <img alt="Jon Barrett">
      <div><div class="signName">Jon Barrett</div>
      <div class="signRole">${titleMarkup}</div>
      <div class="expertise">${disciplines.join("<br>")}</div></div>
    </div>
    <div class="invitation">
      <h2>Thank you for watching <span>the demonstration.</span></h2>
      <p>Explore my proofs of concepts, professional portfolio and LinkedIn profile.</p>
      ${links.map(([label,url,path])=>`<a href="${url}" target="_blank" rel="noopener noreferrer"><svg aria-hidden="true" viewBox="0 0 24 24">${path}</svg><div><div class="platform">${label}</div><span>${url}</span></div></a>`).join('')}
    </div>
    <div class="credits"><div>Development environment: OpenAI Codex</div>
      <div>© 2026 Jon A. Barrett. All rights reserved in original human-authored content and other protectable contributions.</div>
      <div>Independent educational proof of concept. No validated enterprise deployment or organizational affiliation, sponsorship, employment or endorsement implied.</div>
    </div>`;
  card.querySelector('img').src=src;
  return card;
}
