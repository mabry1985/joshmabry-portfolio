// @protolabsai/ui ships TypeScript source, so its imports are type-checked
// here. theming.tsx imports culori, which has no bundled types; the design
// system's own devDependency (@types/culori) does not reach this app.
// Upstream candidate: ship .d.ts for theming, or move @types/culori to deps.
declare module "culori";
