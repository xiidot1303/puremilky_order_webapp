"use client"

import { useEffect } from "react"
import MobileOrderPage from "./components/MobileOrderPage"

export default function Home() {
  useEffect(() => {
    const handleTelegramWebApp = () => {
      if (typeof window !== "undefined") {
        if (window.Telegram?.WebApp) {
          const botUserId = window.Telegram.WebApp.initDataUnsafe?.user?.id
          if (botUserId) {
            localStorage.setItem("bot_user_id", botUserId.toString())
          }
        } else {
          localStorage.setItem("bot_user_id", "206261493")
        }
      }
    }

    handleTelegramWebApp()
  }, [])

  return <MobileOrderPage />
}
