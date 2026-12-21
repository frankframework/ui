// Waits for the Angular Storybook (port 6007) before the React one starts. At start, Storybook checks the
// composed Storybook once: if it answers, the browser loads it without credentials; if not, the browser sends
// credentials, the Angular server's `Access-Control-Allow-Origin: *` does not allow that, and the Angular
// stories fail to load until a restart. Gives up after 5 minutes, so the React Storybook also runs on its own.
const url = 'http://localhost:6007/index.json';
const deadline = Date.now() + 5 * 60_000;

console.log('Waiting for the Angular Storybook on port 6007 …');
while (Date.now() < deadline) {
  try {
    if ((await fetch(url)).ok) process.exit(0);
  } catch {
    // Not up yet.
  }
  await new Promise((resolve) => setTimeout(resolve, 2000));
}
console.warn('The Angular Storybook did not start; the React one runs without it.');
