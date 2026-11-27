import { lazy, Suspense, useSyncExternalStore } from "react";
import Section from "./components/Section";
import Entry from "./components/Entry";
import CopyAddress from "./components/CopyAddress";
import StatusBar from "./components/StatusBar";
import Terms from "./components/Terms";
import { NotesIndex, Note } from "./components/Notes";
import {
  experiences,
  notes,
  projects,
  skillsCategories,
  achievements,
  community,
  links,
  solanaAddress,
} from "./data";
import "./App.css";

// the calendar library and its data fetch shouldn't hold up the first paint
const Contributions = lazy(() => import("./components/Contributions"));

const tabs = [
  ["about", "about"],
  ["work", "work"],
  ["projects", "projects"],
  ["stack", "stack"],
  ["wins", "wins"],
  ["talks", "talks & community"],
  ["values", "terms of working with me"],
  ["contact", "contact"],
];
const ids = tabs.map(([id]) => id);

// the tab lives in the URL hash, so links like /#work and the back button work.
// Unknown hashes (like #top) keep whatever tab is open.
let lastTab = "about";
const readTab = () => {
  const id = location.hash.slice(1);
  if (ids.includes(id)) lastTab = id;
  return lastTab;
};
const onHashChange = (cb) => {
  addEventListener("hashchange", cb);
  return () => removeEventListener("hashchange", cb);
};
// false while prerendering and hydrating, true once running in the browser
const noop = () => () => {};
const useHydrated = () => useSyncExternalStore(noop, () => true, () => false);

// page is "home" (the tabs), "notes" (/notes), or "notes/<id>" (one note);
// set by main.jsx and the prerenderer
function App({ page = "home" }) {
  // the prerendered HTML is built with "about"; the real hash takes over after hydration
  const tab = useSyncExternalStore(onHashChange, readTab, () => "about");
  const hydrated = useHydrated();
  const note = page.startsWith("notes/") && notes.find((n) => `notes/${n.id}` === page);

  // every tab is rendered so the content is in the HTML for crawlers; inactive ones are hidden
  const panel = (id, children) => (
    <Section key={id} name={id} n={ids.indexOf(id) + 1} title={tabs.find(([t]) => t === id)[1]} hidden={tab !== id}>
      {children}
    </Section>
  );

  return (
    <div className="page" id="top">
      <StatusBar />

      <header className="masthead">
        <h1>Rashmin Chaudhari</h1>
        {/* the strip under a newspaper's nameplate; the side "ears" drop on phones */}
        <p className="dateline">
          <span className="ear">Late edition</span>
          <span>chief of staff / quant / ai</span>
          <span className="ear">
            Price: <a href="mailto:rashmin.work@gmail.com">one email</a>
          </span>
        </p>

        <p className="hook">
          Founders hand{"\u00a0"}me the{"\u00a0"}
          <span className="scribble">
            messy part
            <svg viewBox="0 0 200 14" preserveAspectRatio="none" aria-hidden="true">
              <path d="M3 6.5C48 3 118 8.5 197 4M14 11.5C66 8.5 128 12 186 9.5" pathLength="1" />
            </svg>
          </span>
          .
        </p>
        <p className="pitch">
          Chief of staff intern at eigi.ai. I’ve been deep in tech so far, from
          trading systems to Rust and Solana, and now I’m learning GTM on the
          job next to the founder. Got a messy part?{" "}
          <a href="mailto:rashmin.work@gmail.com">Email{"\u00a0"}me</a>, or find me on{" "}
          <a
            href="https://www.linkedin.com/in/rashminchaudhari"
            target="_blank"
            rel="noopener noreferrer"
          >
            LinkedIn
          </a>{" "}
          and{" "}
          <a href="https://x.com/rashcasm" target="_blank" rel="noopener noreferrer">
            X
          </a>
          .
        </p>
      </header>

      {/* 1998-style menu: links separated by pipes, current one in bold */}
      <nav className="tabs" aria-label="Sections">
        <div className="tabs-row">
          {[
            ...tabs.map(([id]) => [id, page === "home" ? `#${id}` : `/#${id}`, page === "home" && tab === id]),
            ["notes", "/notes", page.startsWith("notes")],
          ].map(([id, href, current]) => (
            <span key={id} className="tab">
              <a href={href} aria-current={current ? "page" : undefined}>
                {id}
              </a>
            </span>
          ))}
        </div>
      </nav>

      {page.startsWith("notes") ? (
        <main>
          {/* on a note's own page the note's title is the section heading */}
          <Section name={note ? "note" : "notes"} n={tabs.length + 1} title={note ? note.title : "notes"}>
            {page === "notes" ? <NotesIndex /> : <Note note={note} />}
          </Section>
        </main>
      ) : (
        <main>
          {panel(
            "about",
            <>
              <p>
                I’m the chief of staff intern at{" "}
                <a href="https://eigi.ai" target="_blank" rel="noopener noreferrer">
                  <strong>eigi.ai</strong>
                </a>
                , where we make businesses AI-native. I work with the founder
                across product, tech, and GTM. Tech is home; GTM is the part I’m
                still learning.
              </p>
              <p>
                Until September I built trading infrastructure at{" "}
                <strong>WIN Private Equity</strong>: daily market data pipelines
                across <mark>5,500+ equities and futures</mark>, and{" "}
                <mark>10+ systematic strategies</mark> on top of them. Before
                that I built stock screeners and breakout strategies over 2,200+
                equities at <strong>AimFi Capital</strong>.
              </p>
              <p>
                I love analytical decision making, whether the call is a trading
                strategy, a GTM bet, or what gets prioritized this week.
              </p>
              <p>
                I’m AI-native about my own work too. Claude and the eigi stack
                run most of my workflow on autopilot, so my hours go to the
                parts that actually need a brain: judgment calls, people, and
                deciding what’s worth doing at all.
              </p>
              <p>
                I pick up unfamiliar stacks fast. Rust, ZK circuits, and
                production data engineering all went from zero to shipped in
                weeks. I like building things slightly beyond what I think I can
                build.
              </p>
              <p className="aside">This website will not be getting any fancier.</p>
              <p className="label">commits, last 12 months:</p>
              {hydrated ? (
                <Suspense fallback={<div className="calendar" />}>
                  <Contributions />
                </Suspense>
              ) : (
                <div className="calendar" />
              )}
            </>
          )}

          {panel(
            "work",
            experiences.map((exp) => (
              <Entry
                key={exp.company}
                title={exp.company}
                href={exp.link}
                date={exp.duration}
                meta={`${exp.role} — ${exp.location}`}
                isNew={exp.isNew}
              >
                {exp.summary && <p>{exp.summary}</p>}
                <ul>
                  {exp.details.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
                {exp.quote && (
                  <figure className="quote">
                    <blockquote>
                      <p>“{exp.quote}”</p>
                    </blockquote>
                    <figcaption>{exp.company}, internship letter</figcaption>
                    <details>
                      <summary>read the whole letter</summary>
                      <div className="letter">
                        {exp.letter.map((para) => (
                          <p key={para}>{para}</p>
                        ))}
                      </div>
                    </details>
                  </figure>
                )}

              </Entry>
            ))
          )}

          {panel(
            "projects",
            projects.map((p) => {
              const [first, ...rest] = p.details;
              return (
                <Entry key={p.title} title={p.title} href={p.link} date={p.year} meta={p.tech}>
                  <p>{first}</p>
                  {rest.length > 0 && (
                    <details>
                      <summary>{rest.length} more</summary>
                      <ul>
                        {rest.map((point) => (
                          <li key={point}>{point}</li>
                        ))}
                      </ul>
                    </details>
                  )}
                </Entry>
              );
            })
          )}

          {panel(
            "stack",
            <table className="specs">
              <tbody>
                {skillsCategories.map((cat) => (
                  <tr key={cat.title}>
                    <th scope="row">{cat.title.toLowerCase()}</th>
                    <td>{cat.items.join(", ")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {panel(
            "wins",
            <ul className="log">
              {achievements.map((a) => (
                <li key={a.title}>
                  <span className="yr">{a.year}</span>
                  <span>
                    <strong>{a.title}</strong>, {a.org}. {a.desc}
                  </span>
                </li>
              ))}
            </ul>
          )}

          {panel(
            "talks",
            <ul className="log">
              {community.map((c) => (
                <li key={c.event}>
                  <span className="yr">{c.year}</span>
                  <span>
                    <strong>{c.event}</strong> <em>({c.role.toLowerCase()})</em>.{" "}
                    {c.details.join(" ")}
                  </span>
                </li>
              ))}
            </ul>
          )}

          {panel("values", <Terms />)}

          {panel(
            "contact",
            <>
              <fieldset className="box">
                <legend>reach me</legend>
                <p>Email is best. I read everything.</p>
                <dl className="stack">
                  {links.map((l) => (
                    <div key={l.label}>
                      <dt>{l.label}</dt>
                      <dd>
                        <a
                          href={l.href}
                          {...(l.href.startsWith("http") && {
                            target: "_blank",
                            rel: "noopener noreferrer",
                          })}
                        >
                          {l.text}
                        </a>
                      </dd>
                    </div>
                  ))}
                </dl>
              </fieldset>
              <CopyAddress address={solanaAddress} />
            </>
          )}
        </main>
      )}

      <footer>
        <p className="counter">
          visitors:{" "}
          <span className="odometer">
            <span className="visually-hidden">you</span>
            {["Y", "O", "U"].map((c) => (
              <span key={c} aria-hidden="true">{c}</span>
            ))}
          </span>
        </p>
        <p>
          © 2026 Rashmin Chaudhari. Often misspelled as <em>Rashmi Chaudhari</em>;
          no hard feelings. <a href="#top">↑ top</a>
        </p>
      </footer>
    </div>
  );
}

export default App;
