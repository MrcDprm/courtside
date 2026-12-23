/// <reference types="node" />
import { readFileSync } from 'node:fs';
import type { ConfigContext, ExpoConfig } from 'expo/config';
import { afterEach, describe, expect, it, vi } from 'vitest';
import yapilandir from './app.config';

const oku = (ad: string) => JSON.parse(readFileSync(new URL(ad, import.meta.url), 'utf8'));
const ana = oku('./app.json').expo as ExpoConfig;
const coz = () => yapilandir({ config: structuredClone(ana) } as ConfigContext);

describe('uygulama yapılandırması', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('değişken yokken hocanın uygulaması app.json ile birebir aynıdır', () => {
    vi.stubEnv('APP_VARIANT', '');
    expect(coz()).toEqual(ana);
  });

  it('demo ayrı kimlik, ad ve şema alır; kalan ayarlar aynıdır', () => {
    vi.stubEnv('APP_VARIANT', 'demo');
    const d = coz();
    expect([d.name, d.scheme, d.ios?.bundleIdentifier]).toEqual(['Courtside Demo', 'courtside-demo', 'com.miracdeprem.courtside.demo']);
    expect(d.plugins).toHaveLength(ana.plugins!.length);
    expect(JSON.stringify(d.plugins!.filter((p) => ['expo-image-picker', 'expo-media-library'].includes(p[0] as string)).map((p) => ({ ...(p[1] as object), microphonePermission: '' })))).not.toMatch(/video/i);
  });

  it('eas profilleri kanal ve ortam paylaşmaz', () => {
    const { preview, demo } = oku('./eas.json').build;
    expect(demo.channel).toBe('demo');
    expect(demo.env).toEqual({ APP_VARIANT: 'demo' });
    expect(demo.channel).not.toBe(preview.channel);
    expect(demo.environment).not.toBe(preview.environment);
    expect(preview.env).toBeUndefined();
  });
});
