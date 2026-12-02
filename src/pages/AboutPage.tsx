export function AboutPage() {
  return (
    <section className="info-page">
      <p className="eyebrow">About this project</p>
      <h1>Character Catalog</h1>
      <p className="info-lead">
        A React and TypeScript catalog for browsing characters, URL state, and detail views.
      </p>
      <div className="info-card">
        <p>Author: Вероника, Developer</p>
        <a href="https://github.com/vlfwww" target="_blank" rel="noreferrer">
          GitHub profile
        </a>
        <p>Built as part of the RS School React course.</p>
        <a href="https://rs.school/courses/reactjs" target="_blank" rel="noreferrer">
          Visit the RS School React course
        </a>
      </div>
    </section>
  );
}
