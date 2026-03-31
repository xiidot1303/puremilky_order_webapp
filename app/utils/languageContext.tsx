"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect, type ReactNode } from "react"

type Language = "uz" | "ru"

type Translations = {
  [key in Language]: {
    [key: string]: string
  }
}

const translations: Translations = {
  uz: {
    "Change Language": "Tilni o'zgartirish",
    PureMilky: "PureMilky",
    Basket: "Savat",
    "Your basket is empty": "Savatingiz bo'sh",
    "Continue Shopping": "Xarid qilishni davom ettiring",
    Total: "Jami",
    "Proceed to Checkout": "Buyurtma berish",
    "Add to Cart": "Savatga qo'shish",
    "Search products": "Mahsulotlarni qidirish",
    Search: "Qidirish",
    "No products found": "Mahsulotlar topilmadi",
    "Order Successful": "Buyurtma muvaffaqiyatli",
    "Your order has been successfully created. Thank you for your purchase!":
      "Buyurtmangiz muvaffaqiyatli yaratildi. Xaridingiz uchun rahmat!",
    "Return to Home": "Bosh sahifaga qaytish",
    "Order Unsuccessful": "Buyurtma muvaffaqiyatsiz",
    "We apologize, but there was an error processing your order. Please try again later.":
      "Uzr so'raymiz, ammo buyurtmangizni qayta ishlashda xatolik yuz berdi. Iltimos, keyinroq qayta urinib ko'ring.",
    "Processing...": "Qayta ishlanmoqda...",
    Menu: "Menyu",
    Ordering: "Buyurtma berish",
    "Reconciliation Act": "Solishtirma dalolatnoma",
    "This page is under construction. Reconciliation act functionality will be added soon.":
      "Bu sahifa qurilish jarayonida. Solishtirma dalolatnoma funksiyasi tez orada qo'shiladi.",
    "Generate Reconciliation Act": "Solishtirma dalolatnoma yaratish",
    "Order History": "Buyurtmalar tarixi",
    "Back to Shop": "Do'konga qaytish",
    "Loading orders...": "Buyurtmalar yuklanmoqda...",
    "Try Again": "Qayta urinib ko'ring",
    "No orders found": "Buyurtmalar topilmadi",
    Order: "Buyurtma",
    Quantity: "Miqdori",
    Total: "Jami",
    Favorites: "Sevimlilar",
    "Loading favorites...": "Sevimlilar yuklanmoqda...",
    "Failed to load favorites. Please try again later.":
      "Sevimlilarni yuklashda xatolik yuz berdi. Iltimos, keyinroq qayta urinib ko'ring.",
    "No favorites found": "Sevimlilar topilmadi",
    "Favorite List": "Sevimlilar ro'yxati",
    "Items added to basket successfully!": "Mahsulotlar savatga muvaffaqiyatli qo'shildi!",
    "Added to Basket": "Savatga qo'shildi",
    "Add to Basket": "Savatga qo'shish",
    "so'm": "so'm",
    "Recommended Order": "Tavsiya etilgan buyurtma",
    "Loading recommended products...": "Tavsiya etilgan mahsulotlar yuklanmoqda...",
    "No recommended products found": "Tavsiya etilgan mahsulotlar topilmadi",
    "Recommended Quantity": "Tavsiya etilgan miqdor",
    "Add All to Basket": "Hammasini savatga qo'shish",
    "Clear Basket": "Savatni tozalash",
    "We're currently closed": "Hozir yopiqmiz",
    "You can order products from": "Mahsulotlarni buyurtma qilish vaqti:",
    "Please come back during our working hours.": "Iltimos, ish vaqtimizda qaytib keling.",
    "Enter your feedback here": "Fikringizni shu yerga kiriting",
    "Submit Feedback": "Fikr yuborish",
    "Feedback submitted successfully!": "Fikr muvaffaqiyatli yuborildi!",
    "Failed to submit feedback. Please try again.": "Fikr yuborishda xatolik yuz berdi. Iltimos, qayta urinib ko'ring."
  },
  ru: {
    "Change Language": "Изменить язык",
    PureMilky: "PureMilky",
    Basket: "Корзина",
    "Your basket is empty": "Ваша корзина пуста",
    "Continue Shopping": "Продолжить покупки",
    Total: "Итого",
    "Proceed to Checkout": "Оформить заказ",
    "Add to Cart": "Добавить в корзину",
    "Search products": "Поиск продуктов",
    Search: "Поиск",
    "No products found": "Продукты не найдены",
    "Order Successful": "Заказ успешно оформлен",
    "Your order has been successfully created. Thank you for your purchase!":
      "Ваш заказ успешно создан. Спасибо за покупку!",
    "Return to Home": "Вернуться на главную",
    "Order Unsuccessful": "Заказ не удался",
    "We apologize, but there was an error processing your order. Please try again later.":
      "Приносим извинения, но при обработке вашего заказа произошла ошибка. Пожалуйста, повторите попытку позже.",
    "Processing...": "Обработка...",
    Menu: "Меню",
    Ordering: "Заказ",
    "Reconciliation Act": "Акт сверки",
    "This page is under construction. Reconciliation act functionality will be added soon.":
      "Эта страница находится в разработке. Функциональность акта сверки будет добавлена в ближайшее время.",
    "Generate Reconciliation Act": "Сгенерировать акт сверки",
    "Order History": "История заказов",
    "Back to Shop": "Вернуться в магазин",
    "Loading orders...": "Загрузка заказов...",
    "Try Again": "Попробовать снова",
    "No orders found": "Заказы не найдены",
    Order: "Заказ",
    Quantity: "Количество",
    Total: "Итого",
    Favorites: "Избранное",
    "Loading favorites...": "Загрузка избранного...",
    "Failed to load favorites. Please try again later.":
      "Не удалось загрузить избранное. Пожалуйста, повторите попытку позже.",
    "No favorites found": "Избранное не найдено",
    "Favorite List": "Список избранного",
    "Items added to basket successfully!": "Товары успешно добавлены в корзину!",
    "Added to Basket": "Добавлено в корзину",
    "Add to Basket": "Добавить в корзину",
    "so'm": "сум",
    "Recommended Order": "Рекомендуемый заказ",
    "Loading recommended products...": "Загрузка рекомендуемых продуктов...",
    "No recommended products found": "Рекомендуемые продукты не найдены",
    "Recommended Quantity": "Рекомендуемое количество",
    "Add All to Basket": "Добавить все в корзину",
    "Clear Basket": "Очистить корзину",
    "We're currently closed": "В настоящее время мы закрыты",
    "You can order products from": "Вы можете заказать товары с",
    "Please come back during our working hours.": "Пожалуйста, вернитесь в наше рабочее время.",
    "Enter your feedback here": "Введите ваш отзыв здесь",
    "Submit Feedback": "Отправить отзыв",
    "Feedback submitted successfully!": "Отзыв успешно отправлен!",
    "Failed to submit feedback. Please try again.": "Не удалось отправить отзыв. Пожалуйста, попробуйте еще раз."
  },
}

type LanguageContextType = {
  language: Language
  setLanguage: (lang: Language) => void
  t: (key: string) => string
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>("uz")

  useEffect(() => {
    const storedLanguage = localStorage.getItem("language") as Language
    if (storedLanguage) {
      setLanguage(storedLanguage)
    }
  }, [])

  const changeLanguage = (lang: Language) => {
    setLanguage(lang)
    localStorage.setItem("language", lang)
  }

  const t = (key: string): string => {
    return translations[language][key] || key
  }

  return (
    <LanguageContext.Provider value={{ language, setLanguage: changeLanguage, t }}>{children}</LanguageContext.Provider>
  )
}

export const useLanguage = () => {
  const context = useContext(LanguageContext)
  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider")
  }
  return context
}
