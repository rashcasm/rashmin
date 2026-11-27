import { notes } from "../data";

const byline = (n) => (
  <p className="meta">
    <time dateTime={n.date}>{n.date}</time>
    {n.author && <> · by {n.author}</>}
  </p>
);

// /notes: every note's title, date, and opening paragraph, linking to its own page.
// Each article keeps its old id, so links like /notes#some-note still land on it.
export function NotesIndex() {
  return (
    <div className="notes">
      <p className="meta">
        Things I believe right now, dated so I can be held to them. Pieces by
        other people say so.
      </p>

      {notes.map((n) => (
        <article key={n.id} id={n.id} className="note">
          <h3>
            <a href={`/notes/${n.id}`}>{n.title}</a>
          </h3>
          {byline(n)}
          <p>{n.body[0]}</p>
          {n.body.length > 1 && (
            <p>
              <a href={`/notes/${n.id}`} className="more">
                read the whole note →
              </a>
            </p>
          )}
        </article>
      ))}
    </div>
  );
}

// /notes/<id>: one note on its own page, so search engines and AI answers can cite it.
// App puts the title in the section heading.
export function Note({ note: n }) {
  if (!n) return <p>No note here. <a href="/notes">See all notes</a>.</p>;
  return (
    <article className="notes note">
      <p className="meta">
        <a href="/notes">← all notes</a>
      </p>
      {byline(n)}
      <div className="note-body">
        {n.body.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>
    </article>
  );
}
