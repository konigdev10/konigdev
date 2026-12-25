import { SITE_CONFIG } from "@/lib/constants";

/* Source unique des liens sociaux : URLs et handles consommés via SITE_CONFIG
   tels quels, sans valeur en dur. */

interface SocialLink {
  name: string;
  url: string;
  handle: string;
  iconPath: string;
}

const SOCIAL_LINKS: SocialLink[] = [
  {
    name: "GitHub",
    url: SITE_CONFIG.github.url,
    handle: `@${SITE_CONFIG.github.username}`,
    iconPath:
      "M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z",
  },
  {
    name: "LinkedIn",
    url: SITE_CONFIG.linkedin.url,
    handle: SITE_CONFIG.linkedin.handle,
    iconPath:
      "M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z",
  },
  {
    name: "YouTube",
    url: SITE_CONFIG.youtube.url,
    handle: SITE_CONFIG.youtube.handle,
    iconPath:
      "M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z",
  },
  {
    name: "TikTok",
    url: SITE_CONFIG.tiktok.url,
    handle: SITE_CONFIG.tiktok.handle,
    iconPath:
      "M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V8.69a8.18 8.18 0 004.78 1.52V6.76a4.85 4.85 0 01-1.01-.07z",
  },
  {
    name: "Facebook",
    url: SITE_CONFIG.facebook.url,
    handle: SITE_CONFIG.facebook.handle,
    iconPath:
      "M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z",
  },
  {
    name: "Telegram",
    url: SITE_CONFIG.telegram.url,
    handle: SITE_CONFIG.telegram.handle,
    iconPath:
      "M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z",
  },
];

interface SocialLinksProps {
  /** "labelled" : icône + nom + handle (Contact) ; "icon" : icône seule (Footer). */
  variant?: "labelled" | "icon";
}

export default function SocialLinks({ variant = "icon" }: SocialLinksProps) {
  const labelled = variant === "labelled";

  return (
    <ul className={labelled ? "mt-4 flex flex-wrap gap-3" : "flex flex-wrap gap-3"}>
      {SOCIAL_LINKS.map((social) => (
        <li key={social.name} className={labelled ? "min-w-0" : undefined}>
          <a
            href={social.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${social.name} de ${SITE_CONFIG.brand} (nouvel onglet)`}
            className={
              labelled
                ? "inline-flex min-h-[44px] max-w-full items-center gap-2 rounded-full border border-outline bg-surface px-4 py-2 text-sm font-semibold text-text-title transition-colors hover:border-accent/40 hover:bg-surface-elevated focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent-dark focus-visible:outline-offset-2"
                : "inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-outline bg-surface text-text-body transition-colors hover:bg-surface-elevated hover:text-accent-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent-dark focus-visible:outline-offset-2"
            }
          >
            <svg
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
              focusable="false"
              className={labelled ? "h-5 w-5 shrink-0 text-text-body" : "h-5 w-5"}
            >
              <path d={social.iconPath} />
            </svg>
            {labelled && (
              <>
                <span>{social.name}</span>
                <span className="min-w-0 break-all font-mono text-xs font-normal text-text-muted">
                  {social.handle}
                </span>
              </>
            )}
          </a>
        </li>
      ))}
    </ul>
  );
}
