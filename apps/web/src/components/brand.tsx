import Link from 'next/link';

export function Brand({ href = '/' }: { href?: string }) {
  return (
    <Link href={href} className="brand" aria-label="Barakah Budget home">
      <span className="brand-mark" aria-hidden="true">
        ◆
      </span>
      Barakah Budget
    </Link>
  );
}
