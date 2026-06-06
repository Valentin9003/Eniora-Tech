/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Web3Forms access key — sends the contact form to your email (free). */
  readonly VITE_WEB3FORMS_KEY?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
