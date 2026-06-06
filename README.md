# ENIORA — уебсайт

Премиум, светъл (бяло / златно / черно), интерактивен едностраничен сайт за
софтуерната компания **ENIORA**, изграден с **React + TypeScript + Vite**.

- 🌍 Продукционен домейн: **https://eniora.tech**
- 🗣 Двуезичен: **Български (по подразбиране)** + English (превключвател в навигацията)
- ✉️ Работеща контакт форма (изпраща имейл без сървър, чрез Web3Forms)
- 🎬 Богати, но стабилни анимации (Canvas, CSS, IntersectionObserver — без тежки библиотеки)
- 📱 Изцяло responsive (телефон / таблет / десктоп)

---

## Съдържание

1. [Технологии](#технологии)
2. [Бърз старт](#бърз-старт)
3. [Скриптове](#скриптове)
4. [Структура на проекта](#структура-на-проекта)
5. [Секции на сайта](#секции-на-сайта)
6. [Двуезичност (i18n)](#двуезичност-i18n)
7. [Тема и цветове](#тема-и-цветове)
8. [Анимации и ефекти](#анимации-и-ефекти)
9. [Контакт форма (имейл)](#контакт-форма-имейл)
10. [Как да променя…](#как-да-променя-cheat-sheet) (cheat sheet)
11. [Responsive](#responsive)
12. [Деплой](#деплой)
13. [Бележки](#бележки)

---

## Технологии

| Слой | Технология |
| --- | --- |
| UI | React 18 + TypeScript |
| Build / dev | Vite 6 |
| Стилове | CSS Modules + CSS custom properties (design tokens) |
| Анимации | Canvas API, CSS keyframes, IntersectionObserver |
| Имейл | Web3Forms (serverless) |

Без рутер, без state библиотеки, без UI kit — съзнателно леко и стабилно.

---

## Бърз старт

Изисква **Node.js 18+**.

```bash
npm install      # инсталира зависимостите
npm run dev      # дев сървър на http://localhost:5173 (и "Network" URL за телефон)
```

За преглед на продукционния билд локално:

```bash
npm run build    # type-check (tsc) + билд в /dist
npm run preview  # сервира /dist на http://localhost:4173
```

> Дев и preview сървърите са изложени по мрежата (`host: true` във `vite.config.ts`)
> — отвори показвания **Network** URL (напр. `http://192.168.1.27:5173/`) на телефон
> в същата Wi-Fi мрежа. Ако телефонът не отваря — разреши Node.js през Windows Firewall.

---

## Скриптове

| Команда | Какво прави |
| --- | --- |
| `npm run dev` | Дев сървър с HMR |
| `npm run build` | Type-check + продукционен билд в `dist/` |
| `npm run preview` | Локален преглед на билда |

---

## Структура на проекта

```
EnioraSoft/
├─ index.html                 # HTML обвивка + meta/SEO тагове + шрифтове
├─ vite.config.ts             # Vite конфиг (host: true за дев/preview)
├─ tsconfig.json              # TypeScript конфиг
├─ public/
│  └─ favicon.svg             # фавикон (логото)
└─ src/
   ├─ main.tsx                # входна точка (увива App в I18nProvider)
   ├─ App.tsx                 # подредбата на секциите на страницата
   ├─ vite-env.d.ts           # Vite типове
   ├─ styles/
   │  └─ global.css           # ДИЗАЙН СИСТЕМА: цветове, базови стилове, utility класове
   ├─ i18n/
   │  ├─ translations.ts      # ЦЕЛИЯТ ТЕКСТ на сайта (bg + en)
   │  └─ I18nContext.tsx      # езиков провайдър + useI18n() hook
   ├─ hooks/
   │  ├─ useReveal.ts         # появяване при скрол (IntersectionObserver)
   │  └─ useActiveSection.ts  # маркира активната секция в менюто
   └─ components/
      ├─ Navbar.tsx           # навигация, лого, BG/EN, мобилно меню
      ├─ Hero.tsx             # заглавие, CTA, particles фон, падаща звезда
      ├─ ParticleField.tsx    # canvas „съзвездие" фон (hero)
      ├─ FallingStar.tsx      # падаща звезда + конфети при зареждане
      ├─ Services.tsx         # услуги (6 карти)
      ├─ Audience.tsx         # „За кого е ENIORA" (6 групи)
      ├─ WhyEniora.tsx        # „Защо ENIORA" (стойности + статистики)
      ├─ Technologies.tsx     # движещ се ред с технологии
      ├─ Process.tsx          # процес (7 стъпки, времева линия)
      ├─ Showcase.tsx         # „Възможности" (9 карти)
      ├─ Boundaries.tsx       # „Какво НЕ правим" (3 твърдения)
      ├─ Contact.tsx          # контакт форма (Web3Forms) + телефон/Viber/имейл
      ├─ Footer.tsx           # футър (лого, връзки, контакти)
      ├─ CodeBackdrop.tsx     # плаващи код символи на фона
      ├─ SpotlightCard.tsx    # интерактивна карта (3D наклон + сияние + ръб)
      ├─ Magnetic.tsx         # „магнитни" бутони (следят курсора)
      ├─ ScrollProgress.tsx   # златна лента за прогрес на скрола
      ├─ CountUp.tsx          # анимирано броене на числа
      ├─ Reveal.tsx           # обвивка за появяване при скрол
      ├─ LanguageToggle.tsx   # превключвател BG / EN
      ├─ Logo.tsx             # логото на ENIORA (SVG, 3 изрязвания)
      └─ icons.tsx            # всички икони (stroke SVG)
```

Всеки компонент има собствен `*.module.css` (скопирани стилове, без deep selectors).

---

## Секции на сайта

Редът се управлява в [`src/App.tsx`](src/App.tsx):

1. **Hero** — заглавие, подзаглавие, CTA бутони, particles фон, падаща звезда
2. **Услуги** — софтуер по поръчка, уеб платформи, онлайн магазини, интеграции, бизнес системи, архитектура
3. **За кого е ENIORA** — 6 типа клиенти
4. **Защо ENIORA** — стойности + показатели (центрирано, тъмна секция)
5. **Технологии** — движещ се ред с технологии
6. **Процес** — 7 стъпки (тъмна секция)
7. **Възможности** — 9 неща, които ENIORA изгражда
8. **Какво НЕ правим** — 3 твърдения за доверие (тъмна секция)
9. **Контакти** — форма + телефон / Viber / имейл
10. **Footer**

Тъмните секции (графитено сиво) се редуват със светлите за ритъм.

---

## Двуезичност (i18n)

- **Целият текст** е в [`src/i18n/translations.ts`](src/i18n/translations.ts) — два обекта: `bg` и `en`, с еднаква структура (типизирана с `Dict`).
- Превключвателят **BG / EN** е в навигацията; изборът се пази в `localStorage` и сменя `<html lang>`.
- По подразбиране е **Български**.

**Промяна на текст:** редактирай съответното поле в `bg` (и същото в `en`).
Не пипай ключовете/структурата — само стойностите.

**Добавяне на нов език:** добави трети обект (напр. `de`) със същата структура и
го регистрирай в `translations` накрая на файла.

---

## Тема и цветове

Всички цветове и размери са **CSS променливи** в [`src/styles/global.css`](src/styles/global.css).

Светла тема — в `:root`:

```css
--gold: #dab13e;        /* основното злато */
--gold-strong: #c79a2e;
--gold-deep: #9a7518;   /* четимо злато за дребен текст */
--ink: #16161a;         /* черно */
--bg: #ffffff;          /* фон */
--text: #16161a;        /* основен текст */
```

Тъмните секции — в `.theme-dark` (графитено сиво). Сменяш цвят на едно място → сменя се навсякъде.

**Глобален размер на шрифта:** `html { font-size: 90% }` в `global.css` (намали/увеличи за по-дребен/едър сайт).

---

## Анимации и ефекти

Всичко уважава `prefers-reduced-motion` (изключва се за потребители, които искат по-малко движение).

| Ефект | Къде | Файл |
| --- | --- | --- |
| Particles „съзвездие" (реагира на мишка) | Hero фон | `ParticleField.tsx` |
| Падаща звезда + конфети + примигване на бутона | при зареждане | `FallingStar.tsx` |
| Плаващи код символи | Технологии, Контакти, Процес | `CodeBackdrop.tsx` |
| 3D наклон + сияние + въртящ златен ръб | картите в Услуги/Възможности | `SpotlightCard.tsx` |
| Магнитни бутони | Hero CTA | `Magnetic.tsx` |
| Движещ се ред с технологии | Технологии | `Technologies.tsx` |
| Появяване при скрол | навсякъде | `Reveal.tsx` / `useReveal.ts` |
| Броене на числа | Защо ENIORA | `CountUp.tsx` |
| Лента за прогрес на скрола | най-горе | `ScrollProgress.tsx` |
| Блясък по златните думи, gloss по бутоните, пулсиращи точки | глобално | `global.css` |

**Падащата звезда** пада ~1 сек след зареждане, при всяко отваряне; цели бутона
„Започни проект" (`id="start-project-cta"` в `Hero.tsx`).

---

## Контакт форма (имейл)

Формата изпраща имейл **без сървър**, чрез **Web3Forms** (безплатно, ~250/месец).
Цялата логика е в [`src/components/Contact.tsx`](src/components/Contact.tsx).

**Полета:** Име, Имейл, Телефон, Съобщение - и четирите са **задължителни**.
(Полето „Компания" е премахнато, за да изглежда формата по-достъпна.)

**Валидация:** само при натискане на „Изпрати" (не при фокус/blur, за да не дразни). Проверява:
- Име - попълнено.
- Имейл - валиден формат.
- Телефон - **лека** проверка: приема мобилен и стационарен, BG или международен (цифри,
  интервали, `+`, `-`, `()`, 6-15 цифри). Нарочно нестрого, за да не блокира реални хора.
- Съобщение - поне 10 символа.

**Защита от спам:**
- Скрито honeypot поле.
- Лек **rate limit**: до **2 изпращания на 24 ч** от един браузър (в `localStorage`,
  ключ `eniora_contact_submits`). При надвишаване показва съобщение и не праща.
  > Не е пълна защита (инкогнито/изчистен storage го заобикаля). За по-сериозна -
  > включи hCaptcha в Web3Forms таблото.

**Доставка:** ключът `WEB3FORMS_KEY` е в началото на `Contact.tsx` (публичен по дизайн -
праща само на регистрирания имейл `office.eniora@gmail.com`). В писмото отиват име, имейл,
**телефон** и съобщение; имейлът на клиента става **reply-to**.

**Смяна на получаващия имейл:** регистрирай новия имейл на https://web3forms.com,
вземи нов Access Key и го сложи в `WEB3FORMS_KEY`.

> Бележка: Web3Forms работи само от браузър (client-side) - затова тест от сървър
> (curl) връща грешка, но от истинския сайт работи.

Показваните контакти (Телефон · Viber · Имейл) са в `translations.ts → contact.details`.

---

## Как да променя… (cheat sheet)

| Какво | Къде |
| --- | --- |
| Всякакъв **текст** (BG/EN) | `src/i18n/translations.ts` |
| **Телефон / Viber** | `translations.ts → contact.details` + `src/components/Footer.tsx` |
| Показван **имейл** | `translations.ts → contact.details` (`mail`) |
| Имейл, на който идват **запитванията** | `src/components/Contact.tsx → WEB3FORMS_KEY` (регистрираният в Web3Forms) |
| **Цветове** | `src/styles/global.css` (`:root` и `.theme-dark`) |
| **Размер на шрифта** глобално | `src/styles/global.css → html { font-size }` |
| **Лого** | `src/components/Logo.tsx` (вектор) + `public/favicon.svg` |
| **Ред на секциите** | `src/App.tsx` |
| Текст на конкретна **секция/карта** | съответния обект в `translations.ts` |
| **Иконите** | `src/components/icons.tsx` (+ map-овете в съответния компонент) |

---

## Responsive

- **Mobile-first**, тествани точки на пречупване за телефон / таблет / десктоп.
- Hero се напасва да се събира до стрелката надолу (вкл. тунинг според височината на екрана).
- Навигацията минава в мобилно меню под ~960px; BG/EN остава видим в лентата.
- Картовите мрежи се свиват 3 → 2 → 1 колони.
- Без хоризонтален скрол (всички фон-ефекти са с `overflow: hidden`).

---

## Деплой

Препоръчано: хоствай от **частно** GitHub репо чрез услуга, която билдва сама.
Не е нужно публично репо.

### Преди деплой — качи кода

```bash
git add -A
git commit -m "ENIORA website"
git push
```

### Вариант 1 — Vercel (най-лесно)

1. https://vercel.com → „Continue with GitHub".
2. **Add New… → Project** → дай достъп до частното репо и го импортирай.
3. Vite се разпознава автоматично (Build: `npm run build`, Output: `dist`) → **Deploy**.
4. **Settings → Domains** → добави `eniora.tech` и `www.eniora.tech`; сложи показаните
   DNS записи при регистратора → SSL автоматично.
5. Всеки `git push` авто-деплойва. (Ако клонът ти не е `main`: Settings → Git → Production Branch.)

### Вариант 2 — Cloudflare Pages

pages.cloudflare.com → Create → Connect to Git → частното репо →
Framework preset: **Vite**, Build: `npm run build`, Output: `dist` → Deploy → добави домейна.
(Най-безшевно, ако DNS на eniora.tech е в Cloudflare.)

### Вариант 3 — Netlify

app.netlify.com → Add new site → Import from Git → частното репо →
Build: `npm run build`, Publish: `dist` → Deploy → добави домейна.

### GitHub Pages (изисква публично репо на безплатния план)

Хоствай **само билда** (`dist`) в публично репо. Важно: при под-път
(`username.github.io/repo/`) добави в `vite.config.ts`:

```ts
export default defineConfig({ plugins: [react()], base: '/repo-name/' })
```

При собствен **root домейн** (eniora.tech) → `base: '/'` (по подразбиране) — нищо за промяна.

---

## SEO и пре-рендиране (SSG)

Сайтът е оптимизиран за търсачки:

- **Пре-рендиране (SSG)** чрез `vite-react-ssg` — при `npm run build` цялото
  съдържание се рендира в **статичен HTML** (`dist/index.html` ~100 KB), след което
  се хидратира в браузъра. Google вижда пълен HTML, не празен `<div id="root">`.
  > За едностраничен сайт това дава същата SEO полза като SSR, но остава статичен
  > (лесен и бърз хостинг). Истински per-request SSR не е нужен тук.
- **Meta тагове** в [`index.html`](index.html): `title`, `description`, `canonical`,
  `robots`, Open Graph, Twitter Card, `theme-color`, `lang="bg"`.
- **Структурирани данни (JSON-LD)** — `Organization`, `WebSite`, `ProfessionalService`
  (име, URL, лого, имейл, телефон) → шанс за rich results в Google.
- [`public/robots.txt`](public/robots.txt) + [`public/sitemap.xml`](public/sitemap.xml).
- [`public/og-image.svg`](public/og-image.svg) — изображение за споделяне.

**След деплой (за реално класиране):**
1. Добави домейна в **Google Search Console** (https://search.google.com/search-console)
   и подай `https://eniora.tech/sitemap.xml`.
2. Провери структурираните данни с **Rich Results Test**
   (https://search.google.com/test/rich-results).
3. За най-добри социални визуализации: добави **`public/og-image.png` (1200×630)**
   и смени `og:image` / `twitter:image` в `index.html` от `.svg` на `.png`
   (Facebook/Twitter не рендират SVG).
4. Създай **Google Business Profile** и добави линкове (`sameAs`) към соц. профили
   в JSON-LD — помага за разпознаваемост.
5. Класирането зависи и от **съдържание, скорост и външни връзки**, не само от кода.

---

## Бележки

- Това е **frontend** — целият код отива в браузъра. Няма тайни в проекта
  (Web3Forms ключът е публичен по дизайн), така че деплоят е безопасен.
- Контакт формата няма нужда от env променливи.
- Шрифтове: Inter, Space Grotesk, JetBrains Mono (Google Fonts, заредени в `index.html`).
- Лиценз: частен проект на ENIORA!
```
