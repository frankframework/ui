import './page.css';
import './ff-button';

const theme = new URLSearchParams(location.search).get('theme');
if (theme) document.documentElement.dataset.theme = theme;

// Same grid as the playgrounds, so the parity test can compare it with React.
const buttons = document.querySelector('#buttons')!;
for (const variant of ['primary', 'secondary', 'ghost', 'danger', 'danger-outline']) {
  const row = document.createElement('div');
  row.className = 'flex items-center gap-3';
  row.innerHTML =
    ['sm', 'md', 'lg'].map((size) => `<ff-button variant="${variant}" size="${size}">Button</ff-button>`).join('') +
    `<ff-button variant="${variant}" disabled>Disabled</ff-button>`;
  buttons.append(row);
}

document.querySelector<HTMLFormElement>('#form')!.addEventListener('submit', (event) => {
  event.preventDefault();
  const data = new FormData(event.target as HTMLFormElement);
  document.querySelector('#result')!.textContent = `submitted q=${data.get('q')}`;
});
