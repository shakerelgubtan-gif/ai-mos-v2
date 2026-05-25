# i18n Guide - إضافة ترجمة لأي صفحة جديدة

## الهيكل

الترجمات مخزنة في:
- `messages/en.json` — اللغة الإنجليزية
- `messages/ar.json` — اللغة العربية

## الخطوات لإضافة صفحة جديدة

### 1. أضف مفاتيح الترجمة في `messages/en.json` و `messages/ar.json`

```json
"myPage": {
  "title": "My Page Title",
  "description": "Description text"
}
```

```json
"myPage": {
  "title": "عنوان الصفحة",
  "description": "نص الوصف"
}
```

### 2. استخدم `useTranslations` في الصفحة

```tsx
"use client";
import { useTranslations } from "next-intl";

export default function MyPage() {
  const t = useTranslations("myPage");
  return <h1>{t("title")}</h1>;
}
```

### 3. للمكونات (Components)

```tsx
import { useTranslations } from "next-intl";

export function MyComponent() {
  const t = useTranslations("myPage");
  return <button>{t("submit")}</button>;
}
```

### 4. روابط مع Locale

```tsx
import { useLocale } from "next-intl";
import Link from "next/link";

export function MyLink() {
  const locale = useLocale();
  return <Link href={`/${locale}/dashboard`}>Dashboard</Link>;
}
```

### 5. متغيرات ديناميكية

```tsx
const t = useTranslations("myPage");
return <p>{t("hello", { name: "Ali" })}</p>;
```

في messages:
```json
"hello": "Hello {name}"
```

## القواعد الأساسية

1. **لا تضع نصوص ثابتة** في الكومبوننت - استخدم دائماً `t()`
2. **أضف الترجمة للعربية فوراً** عند إضافة أي مفتاح جديد
3. **استخدم `useLocale()`** للروابط الداخلية
4. **استخدم `locale` param** في Server Components لتحميل الرسائل

## أمثلة

### Server Component (بدون "use client")
```tsx
export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const messages = (await import(`../../messages/${locale}.json`)).default;
  return (
    <NextIntlClientProvider locale={locale} messages={messages}>
      <MyClientComponent />
    </NextIntlClientProvider>
  );
}
```

### Client Component (مع "use client")
```tsx
"use client";
import { useTranslations } from "next-intl";

export function MyClientComponent() {
  const t = useTranslations("dashboard");
  return <h1>{t("title")}</h1>;
}
```
