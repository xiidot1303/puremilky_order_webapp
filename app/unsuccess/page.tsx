'use client'

import { useSearchParams, useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { useLanguage } from '../utils/languageContext'
import { XCircle } from 'lucide-react'
import { Suspense } from 'react'

function UnsuccessContent() {
  const searchParams = useSearchParams()
  const clientId = searchParams.get('client') || '6540'
  const { t } = useLanguage()
  const router = useRouter()

  const handleReturnHome = () => {
    router.push(`/?client=${clientId}`)
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="bg-white p-8 rounded-lg shadow-md max-w-md w-full text-center">
        <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
        <h1 className="text-2xl font-bold text-gray-800 mb-4">{t('Order Unsuccessful')}</h1>
        <p className="text-gray-600 mb-6">{t('We apologize, but there was an error processing your order. Please try again later.')}</p>
        <Button onClick={handleReturnHome} className="w-full bg-blue-500 text-white hover:bg-blue-600">
          {t('Return to Home')}
        </Button>
      </div>
    </div>
  )
}

export default function UnsuccessPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <UnsuccessContent />
    </Suspense>
  )
}
