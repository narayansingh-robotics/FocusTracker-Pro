/// <reference types="vite/client" />

export interface Api {
  platform: NodeJS.Platform
  db: {
    query: <T = unknown>(sql: string, params?: unknown[]) => Promise<T[]>
    run: (sql: string, params?: unknown[]) => Promise<{ lastInsertRowid?: number }>
  }
}

declare global {
  interface Window {
    api: Api
  }
}

export { }
