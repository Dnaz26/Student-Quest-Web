import { useEffect, useState } from "react";
import { googleFavicon, siteIcon } from "@/lib/collegeSearch";

export function CollegeLogo({
  domain,
  large = false,
  className,
}: {
  domain: string | null;
  large?: boolean;
  className?: string;
}) {
  const favicon = domain ? googleFavicon(domain) : "";
  const [src, setSrc] = useState(favicon);

  useEffect(() => {
    setSrc(favicon);
    if (!large || !domain) return undefined;
    const controller = new AbortController();
    void siteIcon(domain, controller.signal).then((icon) => {
      if (!controller.signal.aborted && icon) setSrc(icon);
    });
    return () => controller.abort();
  }, [domain, favicon, large]);

  if (!src) return null;
  return <img src={src} alt="" width={large ? 160 : 28} height={large ? 160 : 28} className={className} />;
}
