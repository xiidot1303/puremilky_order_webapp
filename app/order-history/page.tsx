"use client"

import { useState, useEffect, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import { useLanguage } from "../utils/languageContext"
import { AppSidebar } from "../components/AppSidebar"
import { Button } from "@/components/ui/button"
import { ClipboardList, ArrowLeft, Heart, MessageSquare } from 'lucide-react'
import Link from "next/link"

interface OrderItem {
  id: number
  product: {
    title: string
    id: number
  }
  count: number
  price: number
}

interface Order {
  id: number
  client: number
  datetime: string
  published: boolean
  order_items: OrderItem[]
}

function OrderHistoryContent() {
  const searchParams = useSearchParams()
  const clientId = searchParams.get("client") || "6540"
  const { t, language } = useLanguage()
  const [orders, setOrders] = useState<Order[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [favoritedOrders, setFavoritedOrders] = useState<Set<number>>(new Set())
  const [commentVisibility, setCommentVisibility] = useState<{ [key: number]: boolean }>({})
  const [comment, setComment] = useState<string>("")

  useEffect(() => {
    fetchOrders()
  }, [clientId])

  const fetchOrders = async () => {
    setIsLoading(true)
    setError(null)
    try {
      const response = await fetch("https://w1c.siyob.uz/puremilky-order/orders-list-by-client", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ client: clientId }),
      })
      if (!response.ok) throw new Error("Failed to fetch orders")
      const data = await response.json()
      setOrders(data)
    } catch (error) {
      console.error("Error fetching orders:", error)
      setError("Failed to load orders. Please try again later.")
    } finally {
      setIsLoading(false)
    }
  }

  const handleSaveToFavorites = async (order: Order) => {
    if (favoritedOrders.has(order.id)) return

    try {
      const response = await fetch("https://w1c.siyob.uz/puremilky-order/create-favorites", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          client: clientId,
          favorites_items: order.order_items.map((item) => ({
            product: item.product.id,
            count: item.count,
          })),
        }),
      })

      if (response.status === 201) {
        setFavoritedOrders((prev) => new Set(prev).add(order.id))
      } else {
        console.error("Failed to save to favorites")
      }
    } catch (error) {
      console.error("Error saving to favorites:", error)
    }
  }

  const toggleCommentField = (orderId: number) => {
    setCommentVisibility((prev) => ({ ...prev, [orderId]: !prev[orderId] }))
  }

  const handleFeedbackSubmit = async (orderId: number) => {
    try {
      const response = await fetch("https://w1c.siyob.uz/puremilky-order/feedback-create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          order: orderId,
          comment: comment,
        }),
      })
      if (response.ok) {
        alert(t("Feedback submitted successfully!"))
        setComment("")
        toggleCommentField(orderId)
      } else {
        throw new Error("Failed to submit feedback")
      }
    } catch (error) {
      console.error("Error submitting feedback:", error)
      alert(t("Failed to submit feedback. Please try again."))
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const options: Intl.DateTimeFormatOptions = {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }
    return date.toLocaleString(language === "uz" ? "uz-UZ" : "ru-RU", options)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="sticky top-0 z-10 bg-white shadow-sm">
        <div className="container mx-auto flex items-center justify-between p-4">
          <div className="flex items-center">
            <AppSidebar />
            <h1 className="text-2xl font-bold text-gray-800 ml-2">{t("Order History")}</h1>
          </div>
          <Link href={`/?client=${clientId}`} className="flex items-center text-blue-500 hover:text-blue-600">
            <ArrowLeft className="mr-2 h-5 w-5" />
            <span>{t("Back to Shop")}</span>
          </Link>
        </div>
      </header>

      <main className="container mx-auto p-4">
        {isLoading ? (
          <div className="text-center py-8">
            <ClipboardList className="mx-auto h-16 w-16 text-blue-500 animate-pulse" />
            <p className="mt-4 text-lg font-semibold text-gray-600">{t("Loading orders...")}</p>
          </div>
        ) : error ? (
          <div className="text-center py-8">
            <p className="text-lg font-semibold text-red-500">{error}</p>
            <Button onClick={fetchOrders} className="mt-4">
              {t("Try Again")}
            </Button>
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-8">
            <ClipboardList className="mx-auto h-16 w-16 text-gray-400" />
            <p className="mt-4 text-lg font-semibold text-gray-600">{t("No orders found")}</p>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <div key={order.id} className="bg-white rounded-lg shadow-md p-6 relative">
                <Button
                  onClick={() => handleSaveToFavorites(order)}
                  className={`absolute top-2 right-2 p-1 bg-transparent hover:bg-gray-100 text-gray-600 hover:text-red-500 rounded-full ${
                    favoritedOrders.has(order.id) ? "bg-gray-100" : ""
                  }`}
                  size="sm"
                >
                  <Heart className={`h-5 w-5 ${favoritedOrders.has(order.id) ? "fill-red-500 text-red-500" : ""}`} />
                </Button>
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-semibold text-gray-800">
                    {t("Order")} #{order.id}
                  </h2>
                  <p className="text-sm text-gray-600">{formatDate(order.datetime)}</p>
                </div>
                <div className="space-y-4">
                  {order.order_items.map((item) => (
                    <div key={item.id} className="flex justify-between items-center border-b pb-2">
                      <div>
                        <p className="font-medium">{item.product.title}</p>
                        <p className="text-sm text-gray-600">
                          {t("Quantity")}: {item.count}
                        </p>
                      </div>
                      <p className="font-semibold">
                        {item.price * item.count} {t("so'm")}
                      </p>
                    </div>
                  ))}
                </div>
                <div className="mt-4 text-right">
                  <p className="text-lg font-bold">
                    {t("Total")}: {order.order_items.reduce((sum, item) => sum + item.price * item.count, 0)}{" "}
                    {t("so'm")}
                  </p>
                </div>
                <div className="mt-4">
                  <Button
                    onClick={() => toggleCommentField(order.id)}
                    className={`p-2 rounded-full ${
                      commentVisibility[order.id] ? "bg-blue-100 text-blue-600" : "bg-gray-100 text-gray-600"
                    } hover:bg-blue-200 transition-colors`}
                    size="sm"
                  >
                    <MessageSquare className="h-5 w-5" />
                  </Button>
                  {commentVisibility[order.id] && (
                    <div className="mt-2 space-y-2">
                      <textarea
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        className="w-full p-3 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 resize-none"
                        placeholder={t("Enter your feedback here")}
                        rows={4}
                      />
                      <Button
                        onClick={() => handleFeedbackSubmit(order.id)}
                        className="w-full bg-blue-500 text-white hover:bg-blue-600 transition-colors duration-200 flex items-center justify-center"
                      >
                        <MessageSquare className="h-4 w-4 mr-2" />
                        {t("Submit Feedback")}
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}

export default function OrderHistoryPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <OrderHistoryContent />
    </Suspense>
  )
}
