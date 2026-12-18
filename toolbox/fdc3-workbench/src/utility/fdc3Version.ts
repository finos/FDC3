/**
 * SPDX-License-Identifier: Apache-2.0
 * Copyright FINOS FDC3 contributors - see NOTICE file
 */

/**
 * The Workbench has two modes, selected with the `fdc3Version` URL parameter:
 * '1.2' and '2.0'. The '2.0' mode (shown as "2.0+") uses the current
 * `@finos/fdc3` package, so it also covers Desktop Agents that report a later
 * 2.x or 3.x version.
 */
export const WORKBENCH_MODES = ['2.0', '1.2'];

const LATEST_MODE_MAJOR_VERSIONS = [2, 3];

const majorVersion = (version: string): number | null => {
  const major = parseInt(version.trim().split('.')[0], 10);
  return Number.isNaN(major) ? null : major;
};

/**
 * Returns true when a Desktop Agent reporting `reportedVersion` (from
 * `getInfo().fdc3Version`, e.g. '2.2', '3.0' or '3.0.0-beta.1') is supported
 * by the Workbench mode `mode`.
 */
export const isVersionSupportedByMode = (mode: string, reportedVersion: string | undefined | null): boolean => {
  if (!reportedVersion) {
    return false;
  }
  if (mode === reportedVersion) {
    return true;
  }
  if (mode === '2.0') {
    const major = majorVersion(reportedVersion);
    return major !== null && LATEST_MODE_MAJOR_VERSIONS.includes(major);
  }
  return false;
};

/**
 * Picks the Workbench mode to use for a Desktop Agent's reported version,
 * defaulting to '2.0' when the version is missing or unknown.
 */
export const modeForReportedVersion = (reportedVersion: string | undefined | null): string => {
  return WORKBENCH_MODES.find(mode => isVersionSupportedByMode(mode, reportedVersion)) ?? '2.0';
};

/** The label shown for a Workbench mode, e.g. '2.0+' for the '2.0' mode. */
export const modeLabel = (mode: string): string => (mode === '2.0' ? '2.0+' : mode);
