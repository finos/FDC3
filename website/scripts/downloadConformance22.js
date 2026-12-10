#!/usr/bin/env node

/**
 * Download the published FDC3 2.2 conformance package from npm and expand its
 * static site into static/toolbox/2.2/fdc3-conformance.
 *
 * Also rewrites App Directory URLs from /toolbox/fdc3-conformance/ to
 * /toolbox/2.2/fdc3-conformance/ so the snapshot matches the hosted path.
 */

const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const websiteRoot = path.join(__dirname, '..');
const PACKAGE = '@finos/fdc3-conformance@2.2.3';
const DEST = path.join(websiteRoot, 'static/toolbox/2.2/fdc3-conformance');
const APPD_PATH_FROM = 'toolbox/fdc3-conformance/';
const APPD_PATH_TO = 'toolbox/2.2/fdc3-conformance/';

function main() {
  fs.rmSync(DEST, { recursive: true, force: true });
  fs.mkdirSync(DEST, { recursive: true });

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'fdc3-conformance-2.2-'));
  try {
    console.log(`Downloading ${PACKAGE}...`);
    execFileSync('npm', ['pack', PACKAGE], { cwd: tmp, stdio: 'inherit' });

    const tarball = fs.readdirSync(tmp).find(name => name.endsWith('.tgz'));
    if (!tarball) {
      throw new Error(`npm pack did not produce a tarball for ${PACKAGE}`);
    }

    console.log(`Extracting ${tarball}...`);
    execFileSync('tar', ['-xzf', tarball], { cwd: tmp, stdio: 'inherit' });

    const dist = path.join(tmp, 'package', 'dist');
    if (!fs.existsSync(dist)) {
      throw new Error(`Expected package/dist in ${PACKAGE}, but it was missing`);
    }

    fs.cpSync(dist, DEST, { recursive: true });
    rewriteAppDirectoryPaths(path.join(DEST, 'directories', 'website-conformance.json'));

    console.log(`✓ Expanded ${PACKAGE} into ${path.relative(process.cwd(), DEST)}`);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

function rewriteAppDirectoryPaths(filePath) {
  if (!fs.existsSync(filePath)) {
    console.warn(`Warning: App Directory not found at ${filePath}; skipping path rewrite.`);
    return;
  }

  const content = fs.readFileSync(filePath, 'utf8');
  const updated = content.split(APPD_PATH_FROM).join(APPD_PATH_TO);
  if (updated === content) {
    console.log(`✓ No App Directory path rewrites needed in ${path.relative(process.cwd(), filePath)}`);
    return;
  }

  fs.writeFileSync(filePath, updated, 'utf8');
  console.log(`✓ Rewrote App Directory paths to ${APPD_PATH_TO}`);
}

main();
