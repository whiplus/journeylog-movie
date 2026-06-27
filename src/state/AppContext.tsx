import React, { createContext, useContext, useMemo, useState } from 'react';
import { Clip, GeoPoint, SubtitleLang } from '../types';
import { buildClips, pickMedia, reprocess } from '../logic/media';
import { reverseGeocode } from '../logic/geo';

export type ScreenId = 1 | 2 | 3 | 4 | 5 | 6;

interface AppState {
  screen: ScreenId;
  clips: Clip[];
  subtitleLang: SubtitleLang;
  busy: boolean;
  manualPlaces: { name: string; point: GeoPoint }[];

  go: (s: ScreenId) => void;
  next: () => void;
  back: () => void;
  pickAndBuild: () => Promise<number>;
  toggleClipKind: (id: string) => void;
  setSubtitleLang: (l: SubtitleLang) => void;
  addManualPlace: (name: string, point: GeoPoint) => void;
  resolvePlaceNames: () => Promise<void>;
  reset: () => void;
}

const Ctx = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [screen, setScreen] = useState<ScreenId>(1);
  const [clips, setClips] = useState<Clip[]>([]);
  const [subtitleLang, setSubtitleLang] = useState<SubtitleLang>('ja');
  const [busy, setBusy] = useState(false);
  const [manualPlaces, setManualPlaces] = useState<
    { name: string; point: GeoPoint }[]
  >([]);

  const value = useMemo<AppState>(() => {
    const go = (s: ScreenId) => setScreen(s);
    const next = () => setScreen((s) => (Math.min(6, s + 1) as ScreenId));
    const back = () => setScreen((s) => (Math.max(1, s - 1) as ScreenId));

    return {
      screen,
      clips,
      subtitleLang,
      busy,
      manualPlaces,
      go,
      next,
      back,
      setSubtitleLang,
      reset: () => {
        setClips([]);
        setManualPlaces([]);
        setScreen(1);
      },

      pickAndBuild: async () => {
        setBusy(true);
        try {
          const assets = await pickMedia();
          if (!assets || assets.length === 0) return 0;
          const built = await buildClips(assets);
          setClips(built);
          return built.length;
        } finally {
          setBusy(false);
        }
      },

      toggleClipKind: (id: string) => {
        setClips((prev) =>
          reprocess(
            prev.map((c) =>
              c.id === id
                ? {
                    ...c,
                    kind: c.kind === 'transit' ? 'spot' : 'transit',
                    kindAuto: false,
                  }
                : c
            )
          )
        );
      },

      addManualPlace: (name, point) => {
        setManualPlaces((prev) => [...prev, { name, point }]);
        // attach to the first clip missing a location so the route + subtitles update
        setClips((prev) => {
          const idx = prev.findIndex((c) => !c.location);
          if (idx === -1) return prev;
          const copy = prev.slice();
          copy[idx] = { ...copy[idx], location: point, place: name };
          return reprocess(copy);
        });
      },

      resolvePlaceNames: async () => {
        const updated = await Promise.all(
          clips.map(async (c) => {
            if (c.place || !c.location) return c;
            const name = await reverseGeocode(c.location);
            return name ? { ...c, place: name } : c;
          })
        );
        setClips(reprocess(updated));
      },
    };
  }, [screen, clips, subtitleLang, busy, manualPlaces]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useApp must be used within AppProvider');
  return v;
}
