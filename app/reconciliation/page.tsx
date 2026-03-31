"use client"

import { Suspense, useState } from "react"
import { useSearchParams } from "next/navigation"
import { useLanguage } from "../utils/languageContext"
import { AppSidebar } from "../components/AppSidebar"
import { Button } from "@/components/ui/button"
import { FileText, Calendar } from "lucide-react"
import { Input } from "@/components/ui/input"

function ReconciliationContent() {
  const searchParams = useSearchParams()
  const clientId = searchParams.get("client") || "6540"
  const { t, language } = useLanguage()

  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [pdfUrl, setPdfUrl] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleGenerate = async () => {
    setError(null)
    setPdfUrl(null)

    if (!startDate || !endDate) {
      setError(t("Please select both start and end dates"))
      return
    }

    try {
      const formatDate = (dateString: string) => {
        const date = new Date(dateString)
        return date
          .toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
          })
          .split("/")
          .join(".")
      }

      const response = await fetch("https://w1c.siyob.uz/puremilky-order/reconciliation-act", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          start_period: formatDate(startDate),
          end_period: formatDate(endDate),
          client: clientId,
        }),
      })

      if (response.status === 500) {
        throw new Error(t("An error occurred while generating the reconciliation act"))
      }

      if (response.ok) {
        const blob = await response.blob()
        const url = URL.createObjectURL(blob)
        setPdfUrl(url)
      } else {
        throw new Error(t("Failed to generate reconciliation act"))
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : t("An unknown error occurred"))
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="sticky top-0 z-10 bg-white shadow-sm">
        <div className="container mx-auto flex items-center justify-between p-4">
          <div className="flex items-center">
            <AppSidebar />
            <h1 className="text-2xl font-bold text-gray-800 ml-2">{t("Reconciliation Act")}</h1>
          </div>
        </div>
      </header>

      <main className="container mx-auto p-4">
        <div className="bg-white p-8 rounded-lg shadow-md">
          <FileText className="w-16 h-16 text-blue-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-center mb-4">{t("Reconciliation Act")}</h2>
          <div className="flex flex-col space-y-4 mb-4">
            <div className="flex items-center">
              <Calendar className="mr-2 h-4 w-4" />
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                placeholder={t("Start Date")}
                className="flex-grow"
              />
            </div>
            <div className="flex items-center">
              <Calendar className="mr-2 h-4 w-4" />
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                placeholder={t("End Date")}
                className="flex-grow"
              />
            </div>
          </div>
          <Button onClick={handleGenerate} className="w-full bg-blue-500 text-white hover:bg-blue-600">
            {t("Generate Reconciliation Act")}
          </Button>
          {error && <p className="mt-4 text-red-500 text-center">{error}</p>}
          {pdfUrl && (
            <div className="mt-4">
              <h3 className="text-lg font-semibold mb-2">{t("Generated Reconciliation Act")}</h3>
              <iframe src={pdfUrl} className="w-full h-[600px]" />
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

export default function ReconciliationPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ReconciliationContent />
    </Suspense>
  )
}
