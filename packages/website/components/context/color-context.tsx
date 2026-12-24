'use client'

import { Color } from 'color-core'
import React, { createContext, useContext, useEffect, useState } from 'react'

import { AnimatedBackground } from '@/components/ui/animated-background'

interface ColorContextType {
  color: Color
  setColor: React.Dispatch<React.SetStateAction<Color>>
  updateViewportColor: () => void
}

const ColorContext = createContext<ColorContextType | undefined>(undefined)

interface ColorContextProviderProps {
  children: React.ReactNode
  className?: string
  initialColor?: string
}

const LOCAL_STORAGE_KEY = 'savedColor'

function subscribeToStorage(onStoreChange: () => void) {
  window.addEventListener('storage', onStoreChange)
  return () => window.removeEventListener('storage', onStoreChange)
}

function getSavedColor() {
  return localStorage.getItem(LOCAL_STORAGE_KEY)
}

function getServerSavedColor() {
  return null
}

function subscribeToNothing() {
  return () => {}
}

export function ColorContextProvider({ children, className, initialColor = '#94e3fe' }: ColorContextProviderProps) {
  const isClient = React.useSyncExternalStore(subscribeToNothing, () => true, () => false)
  const savedColor = React.useSyncExternalStore(subscribeToStorage, getSavedColor, getServerSavedColor)
  const [colorOverride, setColorOverride] = useState<Color | null>(null)

  const color = React.useMemo(() => {
    if (colorOverride) return colorOverride
    if (savedColor) {
      try {
        return new Color(savedColor)
      } catch (error) {
        console.error('Error parsing saved color:', error)
      }
    }
    return new Color(initialColor)
  }, [colorOverride, savedColor, initialColor])

  const setColor: React.Dispatch<React.SetStateAction<Color>> = React.useCallback(
    action => {
      setColorOverride(prev => {
        const current =
          prev ??
          (() => {
            try {
              return savedColor ? new Color(savedColor) : new Color(initialColor)
            } catch {
              return new Color(initialColor)
            }
          })()
        return typeof action === 'function' ? (action as (prev: Color) => Color)(current) : action
      })
    },
    [savedColor, initialColor]
  )

  useEffect(() => {
    if (isClient && colorOverride) {
      localStorage.setItem(LOCAL_STORAGE_KEY, colorOverride.toHex())
    }
  }, [colorOverride, isClient])

  const updateViewportColor = React.useCallback(() => {
    if (isClient) {
      const metaThemeColor = document.querySelector('meta[name=theme-color]')
      if (metaThemeColor) {
        metaThemeColor.setAttribute('content', color.toHex())
      }
    }
  }, [color, isClient])

  useEffect(() => {
    if (isClient) {
      updateViewportColor()
    }
  }, [isClient, updateViewportColor])

  const contextValue = React.useMemo(
    () => ({
      color,
      setColor,
      updateViewportColor
    }),
    [color, setColor, updateViewportColor]
  )

  return (
    <ColorContext.Provider value={contextValue}>
      {isClient && <AnimatedBackground key={color.toHex()} color={color} lightCount={30} />}
      {children}
    </ColorContext.Provider>
  )
}

export function useColor() {
  const context = useContext(ColorContext)
  if (!context) {
    console.error('useColor must be used within a ColorContextProvider')
    return {
      color: new Color('#94e3fe'),
      setColor: () => {},
      updateViewportColor: () => {}
    }
  }
  return context
}
