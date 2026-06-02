import { contextBridge } from 'electron'

const api = {
  platform: process.platform
}

if (process.contextIsolated) {
  contextBridge.exposeInMainWorld('api', api)
} else {
  // @ts-expect-error fallback for non-isolated context
  window.api = api
}

export type Api = typeof api
