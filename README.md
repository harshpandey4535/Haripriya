# Haripriya Engineering Demo Website

This repository currently stores a compressed website package: `haripriya-demo-website.tar.gz`.

## Package contents

- `build-smart.html`
- `about.html`
- `brochures.html`

The Windows `.bat` launcher has been removed.

## Vercel deployment note

Vercel does not automatically unpack a `.tar.gz` file. The archive is not a deploy-ready repository root: it does not contain an `index.html` entry page or the referenced `assets/styles.css` and `assets/site.js` files.

To deploy the website, the complete project needs to be extracted into the repository root, including its entry page and assets folder. Once those files are present, configure Vercel as a static site with no build command and the project root as the output directory.
