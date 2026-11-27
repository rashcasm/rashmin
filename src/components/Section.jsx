export default function Section({ name, n, title, hidden, children }) {
  return (
    <section className="section" data-section={name} hidden={hidden}>
      <h2>
        <span className="num">{n}.</span>
        {title}
      </h2>
      {children}
    </section>
  );
}
