# TEK1 KORA

موقع **TEK1 KORA** — نتائج الكورة وترتيب البطولات والهدافين، صفحة HTML ثابتة واحدة بالعربي.

- الموقع: https://idkhamo28-arch.github.io/
- `index.html`: الصفحة كلها في ملف واحد — التصميم والكود والبيانات جواه، من غير أي ملفات خارجية.
- `icon-192.png`: أيقونة الموقع اللي بتظهر في التاب وفي نتايج البحث.
- `robots.txt` و `sitemap.xml`: إعدادات محركات البحث.
- `.nojekyll`: بيخلي GitHub Pages يقدّم الملفات زي ما هي من غير Jekyll.

## تشغيله محليًا

افتح `index.html` في أي متصفح. مفيش build ولا dependencies.

## worker.js

ملف اختياري: Cloudflare Worker بيعمل بروكسي لـ football-data.org — التوكن بيتحط في Secret اسمه `FOOTBALL_TOKEN`، والـ CORS مسموح من أصل الموقع بس. الموقع مش متوصل بيه دلوقتي. تفاصيل التركيب مكتوبة في أول الملف.

---

© TEK1 KORA
