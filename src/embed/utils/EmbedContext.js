import { createContext, useContext, useMemo } from 'react'

const EmbedContext = createContext({
  isEmbedMode: false,
  themeConfig: {},
  parentOrigin: null,
  sessionId: null
})

export const useEmbed = () => useContext(EmbedContext)

export const parseEmbedParams = () => {
  const params = new URLSearchParams(window.location.search)
  return {
    token: params.get('token') || null,
    primaryColor: params.get('primaryColor') || '#000000',
    accentColor: params.get('accentColor') || '#00E0EA',
    backgroundColor: params.get('backgroundColor') || null,
    theme: params.get('theme') || 'dark',
    parentOrigin: params.get('parentOrigin') || '*',
    guestUsername: params.get('guestUsername') || null
  }
}

export const isEmbedRoute = () =>
  window.location.pathname.startsWith('/embed/')

export const useEmbedContext = (embedState) => {
  return useMemo(() => ({
    isEmbedMode: embedState?.isEmbedMode || false,
    themeConfig: embedState?.themeConfig || {},
    parentOrigin: embedState?.parentOrigin || null,
    sessionId: embedState?.sessionId || null
  }), [embedState])
}

export default EmbedContext
