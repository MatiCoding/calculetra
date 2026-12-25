/// <reference types="vite/client" />

interface ImportMetaEnv {
    readonly VITE_UNDER_CONSTRUCTION?: string;
    readonly VITE_SUPABASE_URL?: string;
    readonly VITE_SUPABASE_PUBLISHABLE_KEY?: string;
}

interface ImportMeta {
    readonly env: ImportMetaEnv;
}

// Written by Vite from package.json (see `define` in vite.config.ts).
declare const __APP_VERSION__: string;