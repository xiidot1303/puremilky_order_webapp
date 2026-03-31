"use client"

import { useState, useEffect, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import { useLanguage } from "../utils/languageContext"
import { AppSidebar } from "../components/AppSidebar"
import { Button } from "@/components/ui/button"
import { ClipboardCheck, ArrowLeft, Loader2, ShoppingCart, Package } from "lucide-react"
import Link from "next/link"

interface RecommendedProduct {
  product: {
    id: number
    price: number
    title: string
  }
  quantity: number
}

function RecommendedContent() {
  const searchParams = useSearchParams()
  const clientId = searchParams.get("client") || "6540"
  const { t } = useLanguage()
  const [recommendedProducts, setRecommendedProducts] = useState<RecommendedProduct[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [addedToCart, setAddedToCart] = useState<Set<number>>(new Set())

  useEffect(() => {
    fetchRecommendedProducts()
  }, [])

  const fetchRecommendedProducts = async () => {
    setIsLoading(true)
    setError(null)
    try {
      const response = await fetch("https://w1c.siyob.uz/puremilky-order/recommended-orders-by-client", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ client: clientId }),
      })
      if (!response.ok) throw new Error("Failed to fetch recommended products")
      const data = await response.json()
      setRecommendedProducts(data)
    } catch (error) {
      console.error("Error fetching recommended products:", error)
      setError(t("Failed to load recommended products. Please try again later."))
    } finally {
      setIsLoading(false)
    }
  }

  const addToBasket = (recommendedProduct: RecommendedProduct) => {
    const storedCart = localStorage.getItem("cart")
    const storedCounts = localStorage.getItem("productCounts")
    const cart = storedCart ? JSON.parse(storedCart) : []
    const productCounts = storedCounts ? JSON.parse(storedCounts) : {}

    const existingIndex = cart.findIndex((item: any) => item.id === recommendedProduct.product.id)
    if (existingIndex !== -1) {
      productCounts[recommendedProduct.product.id] =
        (productCounts[recommendedProduct.product.id] || 0) + recommendedProduct.quantity
    } else {
      cart.push(recommendedProduct.product)
      productCounts[recommendedProduct.product.id] = recommendedProduct.quantity
    }

    localStorage.setItem("cart", JSON.stringify(cart))
    localStorage.setItem("productCounts", JSON.stringify(productCounts))
    setAddedToCart((prev) => new Set(prev).add(recommendedProduct.product.id))
  }

  const addAllToBasket = () => {
    const storedCart = localStorage.getItem("cart")
    const storedCounts = localStorage.getItem("productCounts")
    const cart = storedCart ? JSON.parse(storedCart) : []
    const productCounts = storedCounts ? JSON.parse(storedCounts) : {}

    recommendedProducts.forEach((item) => {
      const existingIndex = cart.findIndex((cartItem: any) => cartItem.id === item.product.id)
      if (existingIndex === -1) {
        cart.push(item.product)
      }
      productCounts[item.product.id] = (productCounts[item.product.id] || 0) + item.quantity
    })

    localStorage.setItem("cart", JSON.stringify(cart))
    localStorage.setItem("productCounts", JSON.stringify(productCounts))
    setAddedToCart(new Set(recommendedProducts.map((item) => item.product.id)))
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 bg-background border-b border-border">
        <div className="container mx-auto flex items-center justify-between p-4">
          <div className="flex items-center">
            <AppSidebar />
            <h1 className="text-xl md:text-2xl font-bold text-foreground ml-2">{t("Recommended Order")}</h1>
          </div>
          <div className="flex items-center space-x-2 md:space-x-4">
            <Link href={`/basket?client=${clientId}`} className="relative">
              <ShoppingCart className="h-6 w-6 text-foreground" />
            </Link>
            <Link href={`/?client=${clientId}`} className="flex items-center text-primary hover:text-primary/80">
              <ArrowLeft className="mr-1 h-4 w-4 md:h-5 md:w-5" />
              <span className="hidden md:inline">{t("Back to Shop")}</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="container mx-auto p-4">
        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="ml-2 text-lg font-semibold text-foreground">{t("Loading recommended products...")}</p>
          </div>
        ) : error ? (
          <div className="text-center py-8">
            <p className="text-lg font-semibold text-destructive">{error}</p>
            <Button onClick={fetchRecommendedProducts} className="mt-4">
              {t("Try Again")}
            </Button>
          </div>
        ) : recommendedProducts.length === 0 ? (
          <div className="text-center py-8">
            <ClipboardCheck className="mx-auto h-16 w-16 text-muted-foreground" />
            <p className="mt-4 text-lg font-semibold text-foreground">{t("No recommended products found")}</p>
          </div>
        ) : (
          <>
            <Button
              onClick={addAllToBasket}
              className="mb-4 w-full bg-primary hover:bg-primary/90 text-primary-foreground transition-colors flex items-center justify-center"
            >
              <ShoppingCart className="mr-2 h-4 w-4" />
              {t("Add All to Basket")}
            </Button>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {recommendedProducts.map((item) => (
                <div key={item.product.id} className="bg-card rounded-lg shadow-md p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-3">
                      <Package className="h-8 w-8 text-primary" />
                      <div>
                        <h3 className="font-medium text-foreground">{item.product.title}</h3>
                        <p className="text-sm text-muted-foreground">
                          {t("Recommended Quantity")}: {item.quantity}
                        </p>
                      </div>
                    </div>
                    <p className="font-semibold text-primary">
                      {item.product.price * item.quantity} {t("so'm")}
                    </p>
                  </div>
                  <Button
                    onClick={() => addToBasket(item)}
                    className={`mt-4 w-full ${
                      addedToCart.has(item.product.id)
                        ? "bg-green-500 hover:bg-green-600"
                        : "bg-primary hover:bg-primary/90"
                    } text-primary-foreground transition-colors flex items-center justify-center`}
                    disabled={addedToCart.has(item.product.id)}
                  >
                    <ShoppingCart className="mr-2 h-4 w-4" />
                    {addedToCart.has(item.product.id) ? t("Added to Basket") : t("Add to Basket")}
                  </Button>
                </div>
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  )
}

export default function RecommendedPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <RecommendedContent />
    </Suspense>
  )
}
