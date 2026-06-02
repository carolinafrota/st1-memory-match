const MASCOT_IMAGES = [
  "/logo.png",
  "/mascote-apontando.png",
  "/mascote-braco.png",
  "/mascote-corrida.png",
];

let mascotPromise: Promise<void> | null = null;

function preloadOne(src: string): Promise<void> {
  return new Promise<void>((resolve) => {
    const img = new Image();
    img.onload = () => resolve();
    img.onerror = () => resolve();
    img.src = src;
  });
}

export function preloadMascots(): Promise<void> {
  if (mascotPromise) return mascotPromise;
  mascotPromise = Promise.all(MASCOT_IMAGES.map(preloadOne)).then(() => undefined);
  return mascotPromise;
}

export function preloadList(srcs: string[]): Promise<void> {
  return Promise.all(srcs.map(preloadOne)).then(() => undefined);
}
