"use client"

import { useState, useEffect, useRef, type TouchEvent, Suspense } from "react"
import { Milk, ShoppingCart, Globe, Search, X, Loader2, Heart, Clock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import Image from "next/image"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { useLanguage } from "../utils/languageContext"
import { AppSidebar } from "./AppSidebar"
import { isWorkingHours, getFormattedWorkHours } from "../utils/timeUtils"

const formatPrice = (price: number | string | null): string => {
  if (price === null) return "N/A"
  const numPrice = typeof price === "string" ? Number.parseFloat(price) : price
  return isNaN(numPrice) ? "N/A" : Math.round(numPrice).toString()
}

interface Category {
  id: number
  title: string
}

interface Product {
  id: number
  title: string
  price_for_client: number | null
  region: string
  measurement: string
  weight: number
  quantity_per_pack: number
  price: number
  photo: string
}

function MobileOrderPageContent() {
  const [categories, setCategories] = useState<Category[]>([])
  const [selectedCategoryIndex, setSelectedCategoryIndex] = useState<number>(0)
  const [products, setProducts] = useState<Product[]>([])
  const [cart, setCart] = useState<Product[]>([])
  const [productCounts, setProductCounts] = useState<{ [key: number]: number }>({})
  const [categoriesError, setCategoriesError] = useState<string | null>(null)
  const [productsError, setProductsError] = useState<string | null>(null)
  const [touchStartX, setTouchStartX] = useState<number | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState<Product[]>([])
  const [isSearchVisible, setIsSearchVisible] = useState(false)
  const [isSearching, setIsSearching] = useState(false)
  const [favorites, setFavorites] = useState<Set<number>>(new Set())
  const categoryContainerRef = useRef<HTMLDivElement>(null)
  const searchParams = useSearchParams()
  const clientId = searchParams.get("client") || "12003"
  const { language, setLanguage, t } = useLanguage()
  const [isWithinWorkHours, setIsWithinWorkHours] = useState(isWorkingHours())

  useEffect(() => {
    fetchCategories()
    const storedCart = localStorage.getItem("cart")
    const storedCounts = localStorage.getItem("productCounts")
    if (storedCart) setCart(JSON.parse(storedCart))
    if (storedCounts) setProductCounts(JSON.parse(storedCounts))
  }, [])

  useEffect(() => {
    if (categories.length > 0) {
      fetchProducts(categories[selectedCategoryIndex].id)
    }
  }, [categories, selectedCategoryIndex])

  useEffect(() => {
    const checkWorkHours = () => {
      setIsWithinWorkHours(isWorkingHours())
    }

    checkWorkHours() // Check immediately
    const intervalId = setInterval(checkWorkHours, 60000) // Check every minute

    return () => clearInterval(intervalId)
  }, [])

  const fetchCategories = async () => {
    try {
      const response = await fetch(`https://w1c.siyob.uz/puremilky-order/categories`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          client: clientId,
        }),
      })
      if (!response.ok) throw new Error("Failed to fetch categories")
      const data = await response.json()
      setCategories(data)
      setCategoriesError(null)
    } catch (error) {
      console.error("Error fetching categories:", error)
      setCategories([])
      setCategoriesError("Failed to load categories. Please try again later.")
    }
  }

  const fetchProducts = async (categoryId: number) => {
    try {
      const response = await fetch(`https://w1c.siyob.uz/puremilky-order/products-by-category`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          category: categoryId,
          client: clientId,
        }),
      })
      if (!response.ok) throw new Error("Failed to fetch products")
      const data = await response.json()
      setProducts(data)
      setProductsError(null)
    } catch (error) {
      console.error("Error fetching products:", error)
      setProducts([])
      setProductsError("Failed to load products. Please try again later.")
    }
  }

  const updateCart = (product: Product, increment: boolean) => {
    const currentCount = productCounts[product.id] || 0
    const newCount = Math.max(0, currentCount + (increment ? 1 : -1))

    setProductCounts((prev) => {
      const updated = { ...prev, [product.id]: newCount }
      localStorage.setItem("productCounts", JSON.stringify(updated))
      return updated
    })

    setCart((prev) => {
      let updated
      if (newCount === 0) {
        updated = prev.filter((item) => item.id !== product.id)
      } else {
        const existingIndex = prev.findIndex((item) => item.id === product.id)
        if (existingIndex >= 0) {
          updated = [...prev]
          updated[existingIndex] = product
        } else {
          updated = [...prev, product]
        }
      }
      localStorage.setItem("cart", JSON.stringify(updated))
      return updated
    })
  }

  const handleTouchStart = (e: TouchEvent) => {
    setTouchStartX(e.touches[0].clientX)
  }

  const handleTouchEnd = (e: TouchEvent) => {
    if (touchStartX === null) return

    const touchEndX = e.changedTouches[0].clientX
    const diff = touchStartX - touchEndX

    // Threshold for swipe detection (50px)
    if (Math.abs(diff) > 50) {
      if (diff > 0) {
        // Swipe left
        setSelectedCategoryIndex((prev) => (prev === categories.length - 1 ? 0 : prev + 1))
      } else {
        // Swipe right
        setSelectedCategoryIndex((prev) => (prev === 0 ? categories.length - 1 : prev - 1))
      }
    }

    setTouchStartX(null)
  }

  const toggleLanguage = () => {
    setLanguage(language === "uz" ? "ru" : "uz")
  }

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      setSearchResults([])
      return
    }
    setIsSearching(true)
    try {
      const response = await fetch(`https://w1c.siyob.uz/puremilky-order/products-by-title`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          client: clientId,
          title: searchQuery,
        }),
      })
      if (!response.ok) throw new Error("Failed to fetch search results")
      const data = await response.json()
      setSearchResults(data)
    } catch (error) {
      console.error("Error searching products:", error)
      setSearchResults([])
    } finally {
      setIsSearching(false)
    }
  }

  const toggleSearch = () => {
    setIsSearchVisible(!isSearchVisible)
    if (isSearchVisible) {
      setSearchQuery("")
      setSearchResults([])
    }
  }

  const handleSaveToFavorites = async (productId: number) => {
    if (favorites.has(productId)) {
      // Product is already in favorites, no need to send a request
      return
    }

    try {
      const response = await fetch("https://w1c.siyob.uz/puremilky-order/create-favorites", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          client: clientId,
          favorites_items: [
            {
              product: productId,
              count: 1,
            },
          ],
        }),
      })

      if (response.status === 201) {
        setFavorites((prev) => new Set(prev).add(productId))
      } else {
        console.error("Failed to save to favorites")
      }
    } catch (error) {
      console.error("Error saving to favorites:", error)
    }
  }

  if (!isWithinWorkHours) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center p-8 bg-card rounded-lg shadow-lg">
          <Clock className="w-16 h-16 text-primary mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-foreground mb-4">{t("We're currently closed")}</h1>
          <p className="text-muted-foreground mb-2">
            {t("You can order products from")} {getFormattedWorkHours()}.
          </p>
          <p className="text-muted-foreground">{t("Please come back during our working hours.")}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 bg-background border-b border-border">
        <div className="container mx-auto flex flex-col items-center justify-between p-4 space-y-2">
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center">
              <AppSidebar />
            </div>
            <div className="flex items-center space-x-4">
              {!isSearchVisible && (
                <>
                  <Button onClick={toggleLanguage} variant="outline" size="sm">
                    <Globe className="mr-2 h-4 w-4" />
                    {language === "ru" ? "RU" : "UZ"}
                  </Button>
                  <Link href={`/basket?client=${clientId}`} className="relative">
                    <ShoppingCart className="h-6 w-6 text-foreground" />
                    {cart.length > 0 && (
                      <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
                        {cart.length}
                      </span>
                    )}
                  </Link>
                </>
              )}
              <Button onClick={toggleSearch} variant="ghost" size="sm">
                <Search className="h-5 w-5 text-foreground" />
              </Button>
            </div>
          </div>
          {isSearchVisible && (
            <div className="w-full flex items-center space-x-2">
              <Input
                type="text"
                placeholder={t("Search products")}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-grow"
              />
              <Button onClick={handleSearch} disabled={isSearching}>
                {isSearching ? <Loader2 className="h-4 w-4 animate-spin" /> : t("Search")}
              </Button>
              <Button onClick={toggleSearch} variant="ghost" size="sm">
                <X className="h-5 w-5 text-foreground" />
              </Button>
            </div>
          )}
        </div>
      </header>

      <main className="container mx-auto p-4" onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
        {!isSearchVisible && (
          <>
            {categoriesError && <div className="mb-4 text-destructive">{categoriesError}</div>}
            <div className="relative mb-4">
              <div className="absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-background to-transparent pointer-events-none"></div>
              <div className="absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-background to-transparent pointer-events-none"></div>
              <div
                ref={categoryContainerRef}
                className="mb-6 flex overflow-x-auto whitespace-nowrap pb-2 md:scrollbar-hide"
              >
                {categories.map((category, index) => (
                  <Button
                    key={category.id}
                    onClick={() => setSelectedCategoryIndex(index)}
                    variant={index === selectedCategoryIndex ? "default" : "outline"}
                    className="mr-2 flex-shrink-0"
                  >
                    {category.title}
                  </Button>
                ))}
              </div>
            </div>
          </>
        )}

        {productsError && <div className="mb-4 text-destructive">{productsError}</div>}
        {isSearching ? (
          <div className="flex justify-center items-center h-64">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <>
            {isSearchVisible && searchResults.length === 0 && searchQuery && (
              <div className="text-center py-8">
                <p className="text-xl font-semibold text-muted-foreground">{t("No products found")}</p>
              </div>
            )}
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {(isSearchVisible ? searchResults : products).map((product) => (
                <div key={product.id} className="rounded-lg bg-card p-4 shadow-md transition-shadow hover:shadow-lg">
                  <div className="flex justify-end mb-2">
                    <Button
                      onClick={() => handleSaveToFavorites(product.id)}
                      className={`p-1 bg-transparent hover:bg-accent text-muted-foreground hover:text-accent-foreground rounded-full ${
                        favorites.has(product.id) ? "bg-accent" : ""
                      }`}
                      size="sm"
                    >
                      <Heart className={`h-5 w-5 ${favorites.has(product.id) ? "fill-primary text-primary" : ""}`} />
                    </Button>
                  </div>
                  <div className="relative aspect-square w-full overflow-hidden rounded-md">
                    {product.photo && product.photo !== "" ? (
                      <Image
                        src={product.photo || "/placeholder.svg"}
                        alt={product.title}
                        layout="fill"
                        objectFit="cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-muted">
                        <Milk className="h-12 w-12 text-muted-foreground" />
                      </div>
                    )}
                  </div>
                  <h3 className="mb-1 font-medium text-card-foreground line-clamp-2">{product.title}</h3>
                  <p className="text-sm font-bold text-primary">
                    {formatPrice(
                      (product.price_for_client || product.price) *
                        (product.quantity_per_pack > 0 ? product.quantity_per_pack : 1),
                    )}{" "}
                    so'm
                    {product.quantity_per_pack > 0 && ` / ${t("block")}`}
                  </p>
                  <div className="mt-2 w-full">
                    <div className="flex items-center justify-between">
                      <Button onClick={() => updateCart(product, false)} className="px-2 py-1" variant="outline">
                        -
                      </Button>
                      <div className="flex items-center space-x-2">
                        <input
                          type="number"
                          value={productCounts[product.id] || 0}
                          onChange={(e) => {
                            const newCount = Math.max(0, Number.parseInt(e.target.value) || 0)
                            setProductCounts((prev) => {
                              const updated = { ...prev, [product.id]: newCount }
                              localStorage.setItem("productCounts", JSON.stringify(updated))
                              return updated
                            })
                            setCart((prev) => {
                              let updated
                              if (newCount === 0) {
                                updated = prev.filter((item) => item.id !== product.id)
                              } else {
                                const existingIndex = prev.findIndex((item) => item.id === product.id)
                                if (existingIndex >= 0) {
                                  updated = [...prev]
                                  updated[existingIndex] = product
                                } else {
                                  updated = [...prev, product]
                                }
                              }
                              localStorage.setItem("cart", JSON.stringify(updated))
                              return updated
                            })
                          }}
                          className="w-12 text-center border rounded-md"
                          min="0"
                        />
                      </div>
                      <Button onClick={() => updateCart(product, true)} className="px-2 py-1" variant="outline">
                        +
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  )
}

export default function MobileOrderPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <MobileOrderPageContent />
    </Suspense>
  )
}
