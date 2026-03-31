"use client"

import { useState, useEffect, Suspense } from "react"
import { Milk, ArrowLeft, Globe, Trash2, Clock } from "lucide-react"
import { Button } from "@/components/ui/button"
import Image from "next/image"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { useLanguage } from "../utils/languageContext"
import { useRouter } from "next/navigation"
import { isWorkingHours, getFormattedWorkHours } from "../utils/timeUtils"

const formatPrice = (price: number | string | null): string => {
  if (price === null) return "N/A"
  const numPrice = typeof price === "string" ? Number.parseFloat(price) : price
  return isNaN(numPrice) ? "N/A" : Math.round(numPrice).toString()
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

function BasketPageContent() {
  const [cart, setCart] = useState<Product[]>([])
  const [productCounts, setProductCounts] = useState<{ [key: number]: number }>({})
  const searchParams = useSearchParams()
  const clientId = searchParams.get("client") || "6540"
  const { language, setLanguage, t } = useLanguage()
  const router = useRouter()
  const [isOrdering, setIsOrdering] = useState(false)
  const [shippingDate, setShippingDate] = useState<string | null>(null)
  const [minOrderAmount, setMinOrderAmount] = useState<number | null>(null)
  const [isWithinWorkHours, setIsWithinWorkHours] = useState(isWorkingHours())

  useEffect(() => {
    const storedCart = localStorage.getItem("cart")
    const storedCounts = localStorage.getItem("productCounts")
    if (storedCart) setCart(JSON.parse(storedCart))
    if (storedCounts) setProductCounts(JSON.parse(storedCounts))
  }, [])

  const fetchShippingDate = async () => {
    try {
      const response = await fetch("https://w1c.siyob.uz/puremilky-order/get-shipping-date", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ client: clientId }),
      })
      if (!response.ok) throw new Error("Failed to fetch shipping date")
      const data = await response.json()
      setShippingDate(data.date)
    } catch (error) {
      console.error("Error fetching shipping date:", error)
    }
  }

  const fetchMinOrderAmount = async () => {
    try {
      const response = await fetch("https://w1c.siyob.uz/puremilky-order/get-min-order-amount", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ client: clientId }),
      })
      if (!response.ok) throw new Error("Failed to fetch minimum order amount")
      const data = await response.json()
      setMinOrderAmount(data.amount)
    } catch (error) {
      console.error("Error fetching minimum order amount:", error)
    }
  }

  useEffect(() => {
    fetchShippingDate()
    fetchMinOrderAmount()
  }, [clientId, fetchShippingDate, fetchMinOrderAmount]) // Added clientId and fetchMinOrderAmount as dependencies

  useEffect(() => {
    const checkWorkHours = () => {
      setIsWithinWorkHours(isWorkingHours())
    }

    checkWorkHours() // Check immediately
    const intervalId = setInterval(checkWorkHours, 60000) // Check every minute

    return () => clearInterval(intervalId)
  }, [])

  const updateCart = (product: Product, increment: boolean) => {
    const quantityPerPack = product.quantity_per_pack > 0 ? product.quantity_per_pack : 1
    setProductCounts((prev) => {
      const newCount = (prev[product.id] || 0) + (increment ? 1 : -1)
      const newCounts = { ...prev, [product.id]: Math.max(0, newCount) }
      if (newCounts[product.id] === 0) {
        delete newCounts[product.id]
      }
      localStorage.setItem("productCounts", JSON.stringify(newCounts))
      return newCounts
    })
    setCart((prev) => {
      const newCart = prev.filter((item) => item.id !== product.id)
      if (increment || (productCounts[product.id] && productCounts[product.id] > 1)) {
        newCart.push(product)
      }
      localStorage.setItem("cart", JSON.stringify(newCart))
      return newCart
    })
  }

  const clearBasket = () => {
    setCart([])
    setProductCounts({})
    localStorage.removeItem("cart")
    localStorage.removeItem("productCounts")
  }

  const totalPrice = cart.reduce((sum, product) => {
    const price = product.price_for_client || product.price
    const quantityPerPack = product.quantity_per_pack > 0 ? product.quantity_per_pack : 1
    return sum + price * quantityPerPack * (productCounts[product.id] || 0)
  }, 0)

  const toggleLanguage = () => {
    setLanguage(language === "uz" ? "ru" : "uz")
  }

  const handleOrder = async () => {
    setIsOrdering(true)
    const botUserId = localStorage.getItem("bot_user_id") || "206261493"
    try {
      const response = await fetch("https://w1c.siyob.uz/puremilky-order/create-order", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          client: clientId,
          bot_user: botUserId,
          order_items: cart.map((product) => ({
            product: product.id,
            count: productCounts[product.id] * (product.quantity_per_pack > 0 ? product.quantity_per_pack : 1),
            price: product.price_for_client || product.price,
          })),
        }),
      })

      if (response.status === 201) {
        router.push(`/success?client=${clientId}`)
      } else {
        router.push(`/unsuccess?client=${clientId}`)
      }
    } catch (error) {
      console.error("Error creating order:", error)
      router.push(`/unsuccess?client=${clientId}`)
    } finally {
      setIsOrdering(false)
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
    <div className="min-h-screen bg-gray-50">
      <header className="sticky top-0 z-10 bg-white shadow-sm">
        <div className="container mx-auto flex items-center justify-between p-4">
          <Link href={`/?client=${clientId}`} className="flex items-center">
            <ArrowLeft className="mr-2 h-6 w-6 text-blue-500" />
            <h1 className="text-2xl font-bold text-gray-800">{t("Basket")}</h1>
          </Link>
          <Button onClick={toggleLanguage} variant="outline" size="sm">
            <Globe className="mr-2 h-4 w-4" />
            {t("Change Language")}
          </Button>
        </div>
      </header>

      <main className="container mx-auto p-4">
        {cart.length === 0 ? (
          <div className="text-center py-8">
            <Milk className="mx-auto h-16 w-16 text-gray-400 mb-4" />
            <p className="text-xl font-semibold text-gray-600">{t("Your basket is empty")}</p>
            <Link href={`/?client=${clientId}`} className="mt-4 inline-block text-blue-500 hover:underline">
              {t("Continue Shopping")}
            </Link>
          </div>
        ) : (
          <>
            <div className="space-y-4">
              {cart.map((product) => (
                <div key={product.id} className="flex items-center justify-between bg-white p-4 rounded-lg shadow">
                  <div className="flex items-center space-x-4">
                    <div className="relative w-16 h-16 overflow-hidden rounded-md">
                      {product.photo && product.photo !== "" ? (
                        <Image
                          src={product.photo || "/placeholder.svg"}
                          alt={product.title}
                          layout="fill"
                          objectFit="cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-gray-200">
                          <Milk className="h-8 w-8 text-gray-400" />
                        </div>
                      )}
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-800">{product.title}</h3>
                      <p className="text-sm text-gray-600">
                        {formatPrice(
                          (product.price_for_client || product.price) *
                            (product.quantity_per_pack > 0 ? product.quantity_per_pack : 1),
                        )}{" "}
                        so'm
                        {product.quantity_per_pack > 0 && ` (${product.quantity_per_pack} ${t("per pack")})`}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button
                      onClick={() => updateCart(product, false)}
                      className="px-2 py-1 bg-blue-500 text-white hover:bg-blue-600"
                    >
                      -
                    </Button>
                    <span className="font-bold">
                      {productCounts[product.id] * (product.quantity_per_pack > 0 ? product.quantity_per_pack : 1)}{" "}
                      {product.measurement}
                    </span>
                    <Button
                      onClick={() => updateCart(product, true)}
                      className="px-2 py-1 bg-blue-500 text-white hover:bg-blue-600"
                    >
                      +
                    </Button>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-8 bg-white p-4 rounded-lg shadow">
              <div className="flex justify-between items-center mb-4">
                <span className="text-lg font-semibold">{t("Total")}:</span>
                <span className="text-lg font-bold">{formatPrice(totalPrice)} so'm</span>
              </div>
              {shippingDate && (
                <p className="text-sm text-gray-600 mt-2">
                  {language === "uz"
                    ? `Buyurtmangiz ${shippingDate} sanasida jo'natiladi`
                    : language === "ru"
                      ? `Ваш заказ будет отправлен ${shippingDate}`
                      : `Your order will be shipped on ${shippingDate}`}
                </p>
              )}
              {minOrderAmount !== null && (
                <p className="text-sm text-gray-600 mt-2">
                  {totalPrice < minOrderAmount
                    ? language === "uz"
                      ? `Minimal buyurtma miqdori ${formatPrice(minOrderAmount)} so'm`
                      : language === "ru"
                        ? `Минимальная сумма заказа ${formatPrice(minOrderAmount)} сум`
                        : `Minimum order amount is ${formatPrice(minOrderAmount)} so'm`
                    : ""}
                </p>
              )}
              <div className="flex justify-between items-center mt-4">
                <Button onClick={clearBasket} className="bg-red-500 text-white hover:bg-red-600 flex items-center">
                  <Trash2 className="mr-2 h-4 w-4" />
                  {t("Clear Basket")}
                </Button>
                {minOrderAmount !== null && (
                  <Button
                    onClick={handleOrder}
                    disabled={isOrdering || totalPrice < minOrderAmount}
                    className="bg-blue-500 text-white hover:bg-blue-600 disabled:bg-gray-400"
                  >
                    {isOrdering ? t("Processing...") : t("Proceed to Checkout")}
                  </Button>
                )}
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  )
}

export default function BasketPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <BasketPageContent />
    </Suspense>
  )
}
