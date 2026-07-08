"use client"

import * as React from "react"
import { ThemeProvider as NextThemesProvider } from "next-themes"
import { StyleProvider } from "@/components/style/StyleProvider"

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <StyleProvider>
        {children}
      </StyleProvider>
    </NextThemesProvider>
  )
}
