import ScheduleBuilder from '../../components/schedule-builder';

export const metadata = {
  title: 'Create a Google Calendar Schedule',
  description: 'Build a basketball schedule for games and practices and import it into Google Calendar.',
  alternates: { canonical: '/schedule' }
};

export default function SchedulePage() {
  return (
    <main id="content" tabIndex={-1} className="shell inner-page">
      <section className="page-intro">
        <h1>Create A Team Schedule</h1>
        <p>Add games and practices, then save them individually in Google Calendar or import the entire schedule on a computer.</p>
      </section>
      <ScheduleBuilder />
    </main>
  );
}
