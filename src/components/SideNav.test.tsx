import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { UpdateState, UpdateStatus } from '../domain';
import { demoStatus } from '../lib/fixtures';
import { SideNav } from './SideNav';

const labels: Array<[UpdateStatus, string]> = [
  ['idle', 'Check app version'],
  ['not-configured', 'App updates unavailable'],
  ['checking', 'Checking app version…'],
  ['up-to-date', 'App is up to date'],
  ['available', 'App update available'],
  ['downloading', 'Downloading app update…'],
  ['installing', 'Installing app update…'],
  ['failed', 'App update failed'],
];

function updateState(status: UpdateStatus): UpdateState {
  return {
    status,
    currentVersion: '1.1.0',
    latestVersion: status === 'available' ? '1.2.0' : null,
    releaseUrl: null,
    assetName: null,
    message: `${status} detail`,
  };
}

describe('SideNav app updater status', () => {
  it('distinguishes the app version from a local-data import in progress', () => {
    render(
      <SideNav
        active="home"
        status={{
          ...demoStatus,
          label: 'Updating local data',
          detail: 'Repricing history and scanning local Codex logs…',
        }}
        onNavigate={vi.fn()}
        updateState={{
          ...updateState('up-to-date'),
          latestVersion: '1.1.0',
          message: 'NerfTrack v1.1.0 is up to date.',
        }}
        onUpdate={vi.fn()}
      />,
    );

    expect(screen.getByText('Updating local data')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'App is up to date' })).toBeInTheDocument();
    expect(screen.getByText(/^NerfTrack app · NerfTrack v1\.1\.0 is up to date\./)).toHaveAttribute(
      'aria-live',
      'polite',
    );
  });

  it.each(labels)('identifies the %s state as app-related', (status, label) => {
    render(
      <SideNav
        active="home"
        status={demoStatus}
        onNavigate={vi.fn()}
        updateState={updateState(status)}
        onUpdate={vi.fn()}
      />,
    );

    expect(screen.getByRole('button', { name: label })).toBeInTheDocument();
    expect(screen.getByText(new RegExp(`^NerfTrack app · ${status} detail`))).toHaveAttribute(
      'aria-live',
      'polite',
    );
  });

  it('keeps the installed and latest versions in the app-specific status message', () => {
    render(
      <SideNav
        active="home"
        status={demoStatus}
        onNavigate={vi.fn()}
        updateState={updateState('available')}
        onUpdate={vi.fn()}
      />,
    );

    const message = screen.getByText(/NerfTrack app · available detail/);
    expect(message).toHaveTextContent('installed v1.1.0 · latest v1.2.0');
    expect(screen.getByRole('button', { name: 'App update available' })).toHaveAttribute(
      'title',
      message.textContent,
    );
  });
});
