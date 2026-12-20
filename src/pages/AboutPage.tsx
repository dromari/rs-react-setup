export default function AboutPage() {
  return (
    <section className="about-page">
      <h1>About Character Catalog</h1>
      <p>
        A single-page application for browsing, searching, and inspecting characters from the Rick
        and Morty universe using client-side routing and URL-driven state.
      </p>
      <p>
        Built by{' '}
        <a href="https://github.com/dromari" target="_blank" rel="noreferrer">
          dromari
        </a>{' '}
        for the{' '}
        <a href="https://rs.school/courses/reactjs" target="_blank" rel="noreferrer">
          React Course
        </a>
        .
      </p>
    </section>
  );
}
