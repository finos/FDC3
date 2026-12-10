
# FDC3 Conformance Framework

A framework for testing whether desktop containers implement the [FDC3 standard](https://fdc3.finos.org/).

The tests implemented for each FDC3 version are based on the FDC3 Conformance tests specifications defined by the FDC3 maintainers and hosted on the [FDC3 website](https://fdc3.finos.org/docs/api/conformance/Conformance-Overview). 

Tests in this module currently implement versions 2.0 and 2.2 of the FDC3 Standard.  For old 1.2 conformance testing, please see the [archived FDC3 Conformance project](https://github.com/finos/FDC3-Conformance-Framework).

## What Is It?

- There are many vendors implementing Desktop Agents for the FDC3 standard.
- Developers building apps interoperating with the FDC3 standard want to be sure that their apps will work with every Desktop Agent.
- This suite of conformance tests allows for programmatic verification of an FDC3 Desktop Agent implementation.

## Why Is This Important?

✔️ **Multiple Platforms**

It can be annoying for users to find that features in their apps that they rely on don't work when changing between Desktop Agents.  Hopefully these conformance tests will add security around that.

✔️ **Marketing**

FINOS has created _badges_ to indicate conformance with the FDC3 standard.   By passing the conformance tests and joining the conformance program, firms are able to use those badges in their own marketing materials.

✔️ **Backwards Compatibility**

There are multiple versions of the FDC3 standard.  A Desktop Agent could host apps written in _any one of these versions_.  For that reason, it's important that Desktop Agents are tested to make sure that they keep on supporting apps written against older versions of FDC3.

## How Does It Work?

There are two main parts to conformance:
  
  - Running the tests _locally_
  - Joining the Conformance Program

### Running The Conformance Tests

You can either run the hosted conformance tests on the FDC3 Website, or run them on your local machine (useful if you are making changes).  Instructions for doing either of those things are here:

#### Running From fdc3.finos.org

You can run the FDC3 conformance tests straight from the FDC3 website.  If you have a Desktop Agent supporting the [AppD v2 standard](https://fdc3.finos.org/docs/app-directory/spec), then navigate to this URL and select the AppD record for the version of conformance you want to run:

 - [Conformance Tests Versions](https://fdc3.finos.org/docs/api/conformance/Conformance-Overview#running-the-conformance-tests)

#### Local Installation

Alternatively, you can run the conformance suite from your local machine by following these steps:

1.  **Check Out This Repo**

The FDC3 project is a monorepo and the `toolbox/fdc3-conformance` folder contains the conformance tests.  

2. **Install Dependencies**

In order to get started, install all the dependencies with:

```sh
npm install
```

3.  **Run The Apps Locally**

To run the conformance suite (and all of the other FDC3 project components such as the workbench and demo desktop agent) locally on port 3001:

```sh
npm run dev
```

4.  **Set Up Your Desktop Agent**

Point the Desktop Agent at the local App Directory served with the suite:

`http://localhost:3001/directories/localhost-conformance.json`

That file is `static/directories/localhost-conformance.json`. Its application URLs all use `http://localhost:3001`.

#### Running From The npm Package

`@finos/fdc3-conformance` ships the built site and a server. From any machine with Node.js 22 or newer:

```sh
npx @finos/fdc3-conformance
```

The command serves `dist/` on port 3001 (override with `PORT`) and prints the local App Directory URL. Copy that `dist/` directory onto any static host when you want the same HTML and JavaScript on a website. `dist/directories/website-conformance.json` is the App Directory whose URLs point at `https://fdc3.finos.org`.

### Using The Tests

Once you have configured your desktop agent correctly, open the conformance app and select the tests you wish to run:

<img src="static/selecting.png" alt="Selecting Tests" width="400px" />

The tests run and produce an output in the window.  Failure are shown with a stack trace in red:

<img src="static/failing.png" alt="Running Tests" width="400px" />

Successful runs look something like this:

<img src="static/running.png" alt="Success" width="400px" />

### Running In CI

The automated (non-manual) conformance pack can be run against the FDC3 for Web
reference Desktop Agent with Playwright. Build the workspaces, install Chromium,
and run the CI script from the repository root:

```sh
npm run build
npx playwright install chromium
npm run test:ci --workspace @finos/fdc3-conformance
```

Playwright starts the conformance app and reference Desktop Agent, launches the
runner inside the Desktop Agent, and fails when any automated conformance test
fails. Tests that require a human to use the intent resolver or channel selector
remain excluded from this pack.

The separate **Automated Conformance** workflow runs on pull requests and pushes
to `main` that change the conformance, web-implementation, or agent-proxy source
directories, or the conformance harness and workflow itself. Unrelated pull
requests still run the ordinary tests and coverage without this browser pack.
Once the workflow is on the default branch, maintainers can also use
**Run workflow** in GitHub Actions, or call
`.github/workflows/conformance.yml` from another workflow with `workflow_call`.
Manual and reusable runs do not depend on the path filters. Reports and failure
traces are retained as workflow artifacts for seven days. Since path-filtered
workflows do not run on every pull request, this check should not be required
unconditionally by branch protection.

### Joining The Conformance Program

If you've had a clean run of all the tests locally, why not join the conformance program?

[Instructions to join the Certified FDC3 Desktop Agent Conformance Program](instructions.md)

Once you have followed these steps, you will be allowed to display the FDC3 Compliance Badges within your marketing literature.

<img src="terms-conditions/graphics/1.2/2022_FDC3_CompliantBadge_1.2.png" alt="Conformance with FDC3 1.2" width="100px"><img src="terms-conditions/graphics/2.0/2022_FDC3_CompliantBadge_2.0.png" alt="Conformance with FDC3 2.0"  width="100px">

### Which Desktop Agents Are Conformant?

We publish the details of conformant desktop agents on the [FDC3 Home Page](https://fdc3.finos.org#conformance).  Please check there to find out who FINOS has certified! 
