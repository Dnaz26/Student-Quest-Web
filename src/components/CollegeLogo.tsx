import { useEffect, useState } from "react";
import { schoolLogoSources } from "@/lib/collegeSearch";

export function CollegeLogo({
  domain,
  large = false,
  className,
}: {
  domain: string | null;
  large?: boolean;
  className?: string;
}) {
  const [sourceIndex, setSourceIndex] = useState(0);
  const sources = schoolLogoSources(domain);

  useEffect(() => {
    setSourceIndex(0);
  }, [domain]);

  const src = sources[sourceIndex];
  if (!src) return null;
  return <img src={src} alt="" width={large ? 160 : 28} height={large ? 160 : 28} onError={() => setSourceIndex((index) => index + 1)} className={className} />;
}
