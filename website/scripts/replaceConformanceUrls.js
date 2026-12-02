#!/usr/bin/env node

/**
 * Script to replace hard-coded fdc3.finos.org URLs in the conformance JSON file
 * with the appropriate base URL based on the environment.
 *
 * Priority:
 * 1. FDC3_BASE_URL environment variable (if set)
 * 2. Netlify DEPLOY_PRIME_URL (for preview/branch deploys)
 * 3. Default: https://fdc3.finos.org (for production)
 */

const fs = require('fs');
const path = require('path');

const websiteRoot = path.join(__dirname, '..');

// Determine the base URL to use
function getBaseUrl() {
  // Check for explicit FDC3_BASE_URL first
  if (process.env.FDC3_BASE_URL) {
    return process.env.FDC3_BASE_URL;
  }

  // Check for local development (docusaurus start)
  if (process.env.NODE_ENV === 'development') {
    console.log('Running in development mode');
    return 'http://localhost:3000';
  }

  // For Netlify preview/branch deploys, use DEPLOY_PRIME_URL
  if (process.env.DEPLOY_PRIME_URL && process.env.CONTEXT !== 'production') {
    return process.env.DEPLOY_PRIME_URL;
  }

  // Default to production URL
  return 'https://fdc3.finos.org';
}

const baseUrl = getBaseUrl();
const filePaths = [
  path.join(websiteRoot, 'static/toolbox/fdc3-conformance/directories/website-conformance.json'),
  path.join(websiteRoot, 'static/toolbox/2.2/fdc3-conformance/directories/website-conformance.json'),
];

const oldUrl = 'https://fdc3.finos.org';
const oldUrlPattern = new RegExp(oldUrl.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g');
let sawAnyFile = false;

for (const filePath of filePaths) {
  if (!fs.existsSync(filePath)) {
    console.warn(`Warning: Conformance file not found at ${filePath}. Skipping URL replacement.`);
    console.warn(`  This is normal if conformance files haven't been built yet.`);
    continue;
  }

  sawAnyFile = true;
  const content = fs.readFileSync(filePath, 'utf8');
  const newContent = content.replace(oldUrlPattern, baseUrl);

  if (content !== newContent) {
    fs.writeFileSync(filePath, newContent, 'utf8');
    console.log(`✓ Replaced ${oldUrl} with ${baseUrl} in conformance file`);
    console.log(`  File: ${filePath}`);
  } else {
    console.log(`✓ No URL replacements needed in ${filePath}`);
  }
}

if (!sawAnyFile) {
  process.exit(0);
}
