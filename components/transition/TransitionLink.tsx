"use client";

import Link from "next/link";
import { usePageTransition } from "@/components/transition/TransitionProvider";

type TransitionLinkProps = Omit<
  React.ComponentProps<typeof Link>,
  "href" | "onClick"
> & {
  href: string;
  onClick?: (event: React.MouseEvent<HTMLAnchorElement>) => void;
};

/**
 * Lien interne qui déclenche la transition « rideau » avant de naviguer.
 * En dehors du provider (pages d'erreur, admin), se comporte comme un
 * Link standard. Les ouvertures dans un nouvel onglet, les touches
 * modificatrices, les ancres sur la page courante et les liens externes
 * restent natifs.
 */
export default function TransitionLink({
  href,
  onClick,
  ...rest
}: TransitionLinkProps) {
  const { navigate } = usePageTransition();

  const isInternal =
    href.startsWith("/") && !href.startsWith("//") && !href.includes("://");

  const handleClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (event.defaultPrevented) return;
    if (!isInternal || !navigate) return;
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    ) {
      return;
    }

    const url = new URL(href, window.location.href);
    /* Même route (ancres, query sur la page courante) : navigation native. */
    if (url.pathname === window.location.pathname) return;

    event.preventDefault();
    navigate(href);
  };

  return (
    <Link href={href} onClick={handleClick} {...rest} />
  );
}
