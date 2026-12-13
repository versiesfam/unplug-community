/** The Unplug Ministry (MAD) logo. */
export function MinistryLogo({ size = 28 }: { size?: number }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/ministry/mad.png" alt="" width={size} height={size} className="inline-block object-contain align-middle shrink-0" style={{ width: size, height: size }} />;
}
