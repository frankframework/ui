# Security policy

## Reporting a vulnerability

Please do not open a public issue. Mail security@frankframework.org with the word "SECURITY" in the subject, as for the
[Frank!Framework itself](https://github.com/frankframework/frankframework/blob/master/SECURITY.md). Tell us the package
and version, and how to reproduce it.

## Supported versions

Only the newest version of the packages gets fixes. During the pilot that is the one under the `next` tag on npm.

## What apps do themselves

- **Files:** `FileDropArea` looks at a file's name and the type the browser reports. The server must check what is in it.
- **Content Security Policy:** see [Theming](https://frankframework.github.io/ui/?path=/docs/docs-theming--docs) for the
  one inline script an app may add.
