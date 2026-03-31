"use client"

import { useState, useEffect, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import { useLanguage } from "../utils/languageContext"
import { AppSidebar } from "../components/AppSidebar"
import { Button } from "@/components/ui/button"
import { Heart, ArrowLeft, Loader2, Trash2, ShoppingCart } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"

interface FavoriteItem {
  product: {
    id: number
    title: string
    price: number
  }
  count: number
}

interface Favorite {
  id: number
  favorites_items: FavoriteItem[]
}

function FavoritesContent() {
  const searchParams = useSearchParams()
  const clientId = searchParams.get("client") || "6540"
  const { t, language } = useLanguage()
  const [favorites, setFavorites] = useState<Favorite[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [clickedFavorites, setClickedFavorites] = useState<Set<number>>(new Set())
  const router = useRouter()

  useEffect(() => {
    fetchFavorites()
  }, [clientId])

  const fetchFavorites = async () => {
    setIsLoading(true)
    setError(null)
    try {
      const response = await fetch("https://w1c.siyob.uz/puremilky-order/favorites-list-by-client", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ client: clientId }),
      })
      if (!response.ok) throw new Error("Failed to fetch favorites")
      const data = await response.json()
      setFavorites(data)
    } catch (error) {
      console.error("Error fetching favorites:", error)
      setError(t("Failed to load favorites. Please try again later."))
    } finally {
      setIsLoading(false)
    }
  }

  const addToBasket = (favoriteItems: FavoriteItem[]) => {
    const storedCart = localStorage.getItem("cart")
    const storedCounts = localStorage.getItem("productCounts")
    const cart = storedCart ? JSON.parse(storedCart) : []
    const productCounts = storedCounts ? JSON.parse(storedCounts) : {}

    favoriteItems.forEach((item) => {
      const existingIndex = cart.findIndex((cartItem: any) => cartItem.id === item.product.id)
      if (existingIndex !== -1) {
        productCounts[item.product.id] = (productCounts[item.product.id] || 0) + item.count
      } else {
        cart.push(item.product)
        productCounts[item.product.id] = item.count
      }
    })

    localStorage.setItem("cart", JSON.stringify(cart))
    localStorage.setItem("productCounts", JSON.stringify(productCounts))
  }

  const deleteFavorite = async (favoriteId: number) => {
    try {
      const response = await fetch("https://w1c.siyob.uz/puremilky-order/delete-favorites", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ favorites_id: favoriteId }),
      })
      if (response.ok) {
        setFavorites(favorites.filter((fav) => fav.id !== favoriteId))
      } else {
        throw new Error("Failed to delete favorite")
      }
    } catch (error) {
      console.error("Error deleting favorite:", error)
      alert(t("Failed to delete favorite. Please try again."))
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="sticky top-0 z-10 bg-white shadow-sm">
        <div className="container mx-auto flex items-center justify-between p-4">
          <div className="flex items-center">
            <AppSidebar />
            <h1 className="text-2xl font-bold text-gray-800 ml-2">{t("Favorites")}</h1>
          </div>
          <div className="flex items-center space-x-4">
            <Link href={`/basket?client=${clientId}`} className="relative">
              <ShoppingCart className="h-6 w-6 text-gray-600" />
            </Link>
            <Link href={`/?client=${clientId}`} className="flex items-center text-blue-500 hover:text-blue-600">
              <ArrowLeft className="mr-2 h-5 w-5" />
              <span>{t("Back to Shop")}</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="container mx-auto p-4">
        {isLoading ? (
          <div className="text-center py-8">
            <Loader2 className="mx-auto h-16 w-16 text-blue-500 animate-spin" />
            <p className="mt-4 text-lg font-semibold text-gray-600">{t("Loading favorites...")}</p>
          </div>
        ) : error ? (
          <div className="text-center py-8">
            <p className="text-lg font-semibold text-red-500">{error}</p>
            <Button onClick={fetchFavorites} className="mt-4">
              {t("Try Again")}
            </Button>
          </div>
        ) : favorites.length === 0 ? (
          <div className="text-center py-8">
            <Heart className="mx-auto h-16 w-16 text-gray-400" />
            <p className="mt-4 text-lg font-semibold text-gray-600">{t("No favorites found")}</p>
          </div>
        ) : (
          <>
            {favorites.map((favorite) => (
              <div key={favorite.id} className="bg-white rounded-lg shadow-md p-6 mb-6 relative">
                <Button
                  onClick={() => deleteFavorite(favorite.id)}
                  className="absolute top-1 right-2 p-2 bg-red-500 hover:bg-red-600 text-white rounded-full"
                  size="sm"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
                <div className="mb-4">
                  <h2 className="text-xl font-semibold">
                    {t("Favorite List")} #{favorite.id}
                  </h2>
                </div>
                <div className="space-y-4">
                  {favorite.favorites_items.map((item) => (
                    <div
                      key={`${favorite.id}-${item.product.id}`}
                      className="flex justify-between items-center border-b pb-2"
                    >
                      <div>
                        <h3 className="font-medium">{item.product.title}</h3>
                        <p className="text-sm text-gray-600">
                          {t("Quantity")}: {item.count}
                        </p>
                      </div>
                      <div className="flex items-center">
                        <p className="font-semibold">
                          {item.product.price * item.count} {t("so'm")}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex justify-between items-center">
                  <Button
                    onClick={() => {
                      addToBasket(favorite.favorites_items)
                      alert(t("Items added to basket successfully!"))
                      setClickedFavorites((prev) => new Set(prev).add(favorite.id))
                    }}
                    className={`flex items-center ${
                      clickedFavorites.has(favorite.id)
                        ? "bg-green-500 hover:bg-green-600"
                        : "bg-blue-500 hover:bg-blue-600"
                    } text-white`}
                    disabled={clickedFavorites.has(favorite.id)}
                  >
                    <ShoppingCart className="mr-2 h-4 w-4" />
                    {clickedFavorites.has(favorite.id) ? t("Added to Basket") : t("Add to Basket")}
                  </Button>
                  <p className="text-lg font-bold">
                    {t("Total")}:{" "}
                    {favorite.favorites_items.reduce((sum, item) => sum + item.product.price * item.count, 0)}{" "}
                    {t("so'm")}
                  </p>
                </div>
              </div>
            ))}
          </>
        )}
      </main>
    </div>
  )
}

export default function FavoritesPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <FavoritesContent />
    </Suspense>
  )
}
