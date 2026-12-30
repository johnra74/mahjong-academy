import { isTileKindId } from '@/domain/tiles';
import { parseMarkup } from '@/learning/content/markup';
import { TermLink } from '@/ui/components/TermLink';
import { Tile } from '@/ui/components/Tile';

/** Renders lesson text with {term:id} links and {tile:kind} chips. */
export function MarkupText({ text }: { text: string }) {
  return (
    <>
      {parseMarkup(text).map((s, i) => {
        if (s.type === 'text') return <span key={i}>{s.text}</span>;
        if (s.type === 'term') return <TermLink key={i} id={s.id} label={s.label} />;
        return isTileKindId(s.kind) ? (
          <Tile key={i} tile={s.kind} size="xs" className="mx-0.5 align-middle" />
        ) : (
          <span key={i}>{s.kind}</span>
        );
      })}
    </>
  );
}
