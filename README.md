# TEK1 KORA — Cloudflare Worker (بروكسي football-data.org)

الـ worker ده بياخد طلبات الموقع ويروح بيها لـ football-data.org بدل ما المتصفح يكلم الـ API مباشرة،
فالتوكن يفضل مستخبي على السيرفر، والـ CORS يبقى مسموح من أصل الموقع بس.

**مفيش أي توكن في الكود ولا في المستودع.** التوكن بيتحط في Cloudflare كـ Secret.

## خطوات التركيب

1. ادخل Cloudflare Dashboard → **Workers & Pages** → **Create** → **Worker**.
2. سمّيه مثلًا `tek1kora-proxy` → **Deploy**.
3. من صفحة الـ worker: **Edit code** → امسح الكود الافتراضي → الصق محتوى `worker.js` → **Deploy**.
4. **Settings** → **Variables and Secrets** → **Add**:
   - Type: **Secret**
   - Name: `FOOTBALL_TOKEN`
   - Value: التوكن بتاعك من football-data.org
   → **Save and deploy**.
5. انسخ رابط الـ worker، شكله: `https://tek1kora-proxy.<your-subdomain>.workers.dev`.

## ربط الموقع بالـ worker

الموقع دلوقتي بينادي `https://api.football-data.org` مباشرة. عشان يعدي من الـ worker، في `index.html` غيّر أساس الرابط:

```js
// قبل
const url='https://api.football-data.org/v4/matches?dateFrom='+from+'&dateTo='+to;

// بعد
const url='https://tek1kora-proxy.<your-subdomain>.workers.dev/v4/matches?dateFrom='+from+'&dateTo='+to;
```

والأسهل: حط الرابط في ثابت واحد فوق في الملف واستخدمه في كل الطلبات.

## اختبار سريع

- من صفحة الموقع في المتصفح: الطلبات المفروض ترجع JSON عادي.
- لو فتحت رابط الـ worker مباشرة في تاب جديد هيرجع `{"error":"origin_not_allowed"}` — ده صح، لأن الـ CORS مسموح لأصل الموقع بس.

## لو أصل الموقع اتغير

`ALLOWED_ORIGIN` في أول `worker.js` هو `https://idkhamo28-arch.github.io`. لو الموقع اتنقل لدومين تاني، غيّره واعمل deploy تاني.

## ملاحظات

- البلان المجاني: 100,000 طلب في اليوم.
- football-data.org المجاني: 10 طلبات في الدقيقة، والكاش 20 ثانية بيقلل الاستهلاك.
- لو التوكن اتسرّب، اعمله rotate من football-data.org وحدّث الـ Secret.
