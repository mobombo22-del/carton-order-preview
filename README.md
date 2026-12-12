# معاينة طلبية كراتين

أداة بسيطة بالعربي (من اليمين للشمال) لتاجر الجملة الصغير: تكتب المنتجات، سعر الزوج، عدد الأزواج في الكرتونة، وعدد الكراتين، والأداة تحسب إجمالي الأزواج والإجمالي الكلي وتجهّز ملخص طلبية جاهز للنسخ أو الإرسال على واتساب.

A small Arabic, right-to-left carton order preview tool for small wholesalers. Enter products with price per pair, pairs per carton and number of cartons; the tool shows carton totals and the grand total and produces a copyable order summary for WhatsApp.

## المحتوى

- `index.html` — الصفحة
- `styles.css` — التنسيق (موبايل أولاً، RTL)
- `app.js` — الحساب وتوليد الملخص
- `sw.js` + `manifest.json` + `icon.svg` — تشغيل بدون إنترنت وتثبيت على الشاشة الرئيسية

## ملاحظات

- كل المنتجات والأرقام في النسخة التجريبية أمثلة وهمية. مفيش كتالوج حقيقي، ولا أسماء عملاء، ولا أرقام تليفونات، ولا صور خاصة.
- الأداة صفحة ثابتة بالكامل: مفيش سيرفر ولا قاعدة بيانات. البيانات بتتخزن في متصفح المستخدم فقط (localStorage).
- الحسابات: إجمالي أزواج السطر = الأزواج في الكرتونة × عدد الكراتين، وإجمالي السطر = إجمالي الأزواج × سعر الزوج.

## التشغيل

افتح `index.html` في أي متصفح، أو استخدم الرابط المنشور على GitHub Pages.
