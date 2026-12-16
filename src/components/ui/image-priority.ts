/**
 * Props next/image de l'image principale d'une page (celle qui compte pour le
 * LCP) : chargée tout de suite et en priorité réseau haute. À réserver à une
 * image par page, sinon la priorité ne veut plus rien dire. Next 16 déconseille
 * de combiner `preload` avec `loading`/`fetchPriority` : on n'utilise que ces deux-là
 * (React ajoute de lui-même le <link rel="preload"> correspondant).
 */
export const imagePriority = (isMain: boolean) => (isMain ? ({ loading: "eager", fetchPriority: "high" } as const) : {});
