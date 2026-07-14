import TaskDashboard from '../components/task-dashboard';

export default function HomePage() {
  return (
    <main className="page-shell">
      <section className="hero-card">
        <div className="eyebrow">BugForge assessment starter</div>
        <h1>Operational task management with a production incident mindset.</h1>
        <p>
          Track tasks, surface regressions, and keep the delivery loop tight while
          preserving a clean path for investigation, verification, and documentation.
        </p>
      </section>
      <TaskDashboard />
    </main>
  );
}