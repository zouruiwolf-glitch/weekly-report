import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { APP_VERSION } from '@/lib/app-meta';

function readJson<T>(path: string): T {
  return JSON.parse(readFileSync(resolve(process.cwd(), path), 'utf8')) as T;
}

describe('version consistency', () => {
  it('keeps package, Tauri config, Rust package, and UI version aligned', () => {
    const packageJson = readJson<{ version: string }>('package.json');
    const tauriConfig = readJson<{ version: string }>('src-tauri/tauri.conf.json');
    const cargoToml = readFileSync(resolve(process.cwd(), 'src-tauri/Cargo.toml'), 'utf8');
    const cargoVersion = cargoToml.match(/^version = "([^"]+)"/m)?.[1];
    const cargoLock = readFileSync(resolve(process.cwd(), 'src-tauri/Cargo.lock'), 'utf8');
    const cargoLockAppVersion = cargoLock.match(/\[\[package\]\]\s+name = "app"\s+version = "([^"]+)"/)?.[1];

    expect(APP_VERSION).toBe(packageJson.version);
    expect(tauriConfig.version).toBe(packageJson.version);
    expect(cargoVersion).toBe(packageJson.version);
    expect(cargoLockAppVersion).toBe(packageJson.version);
  });
});
