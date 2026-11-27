const form = document.querySelector('#brief');
const status = document.querySelector('#status');

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const team = data.get('team').trim();
  const features = data.getAll('feature');
  if (!team || features.length === 0) {
    status.textContent = 'Enter a team name and choose at least one feature.';
    return;
  }

  const brief = ['coachX Website Project Brief', '', 'Team: ' + team, '', 'Requested features', ...features.map((feature) => '- ' + feature), ''].join('\n');
  const url = URL.createObjectURL(new Blob([brief], { type: 'text/plain;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'coachx-project-brief.txt';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  status.textContent = 'Your project brief is ready to download.';
});

document.querySelector('#plan-link').addEventListener('click', () => {
  form.closest('details').open = true;
});

if (window.location.hash === '#plan') {
  form.closest('details').open = true;
}
