"use client"

import { useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { useLanguage } from "../utils/languageContext"
import { Menu, ShoppingCart, FileText, ClipboardList, Heart, ClipboardCheck } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"

export function AppSidebar() {
  const [open, setOpen] = useState(false)
  const searchParams = useSearchParams()
  const clientId = searchParams.get("client") || "6540"
  const { t } = useLanguage()

  const menuItems = [
    { icon: ShoppingCart, label: "Ordering", href: `/` },
    { icon: ClipboardCheck, label: "Recommended Order", href: `/recommended` },
    { icon: FileText, label: "Reconciliation Act", href: `/reconciliation` },
    { icon: ClipboardList, label: "Order History", href: `/order-history` },
    { icon: Heart, label: "Favorites", href: `/favorites` },
  ]

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="md:hidden">
          <Menu className="h-6 w-6" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-[300px] sm:w-[400px] bg-white dark:bg-gray-800">
        <SheetHeader>
          <SheetTitle>{t("Menu")}</SheetTitle>
        </SheetHeader>
        <nav className="flex flex-col space-y-4 mt-4">
          {menuItems.map((item) => (
            <Link
              key={item.label}
              href={`${item.href}?client=${clientId}`}
              onClick={() => setOpen(false)}
              className="flex items-center space-x-2 text-lg hover:text-blue-500 transition-colors"
            >
              <item.icon className="h-5 w-5" />
              <span>{t(item.label)}</span>
            </Link>
          ))}
        </nav>
      </SheetContent>
    </Sheet>
  )
}
