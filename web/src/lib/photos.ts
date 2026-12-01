import { useEffect, useState } from "react";

export interface PhotoManifest {
  produtos: Record<string, string[]>;
  campanha: string[];
  /** Foto avulsa em alta para o topo da home; sem ela, usa o 1º quadro da campanha. */
  hero: string | null;
}

const EMPTY: PhotoManifest = { produtos: {}, campanha: [], hero: null };
let cache: Promise<PhotoManifest> | null = null;

/** Lê uma vez o manifest gerado por `npm run fotos`. Sem fotos, o site usa os desenhos SVG. */
export function loadPhotos(): Promise<PhotoManifest> {
  cache ??= fetch("/fotos/manifest.json")
    .then((r) => (r.ok ? r.json() : EMPTY))
    .then((m: Partial<PhotoManifest>) => ({ produtos: m.produtos ?? {}, campanha: m.campanha ?? [], hero: m.hero ?? null }))
    .catch(() => EMPTY);
  return cache;
}

export function usePhotos(): PhotoManifest {
  const [photos, setPhotos] = useState<PhotoManifest>(EMPTY);
  useEffect(() => {
    let alive = true;
    loadPhotos().then((p) => alive && setPhotos(p));
    return () => {
      alive = false;
    };
  }, []);
  return photos;
}
