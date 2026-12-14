// Central asset manifest
// All media paths maintained in one place

export const ASSETS = {
  brand: {
    logo: "/assets/brand/logo.png",
  },
  hero: {
    archive: "/assets/hero/hero-archive.mp4",
  },
  repository: {
    scanning: "/assets/repository/scanning.mp4",
  },
  transformation: {
    transformation: "/assets/transformation/transformation.mp4",
    codeOrganization: "/assets/transformation/code-organization.mp4",
  },
  finale: {
    skillPackage: "/assets/finale/skill-package.mp4",
  },
} as const;

export type AssetKey = keyof typeof ASSETS;
