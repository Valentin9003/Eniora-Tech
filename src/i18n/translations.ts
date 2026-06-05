export type Lang = 'bg' | 'en'

export interface Dict {
  nav: {
    services: string
    why: string
    technologies: string
    process: string
    work: string
    startProject: string
  }
  hero: {
    eyebrow: string
    titleStart: string
    titleHighlight: string
    lead: string
    ctaStart: string
    ctaServices: string
    badge: string
    stats: { value: string; label: string }[]
  }
  services: {
    eyebrow: string
    titleStart: string
    titleHighlight: string
    subtitle: string
    items: { id: string; title: string; description: string; points: string[] }[]
  }
  why: {
    eyebrow: string
    titleStart: string
    titleHighlight: string
    subtitle: string
    statLabel1: string
    statLabel2: string
    statValue2: string
    items: { id: string; title: string; description: string }[]
  }
  tech: {
    eyebrow: string
    titleStart: string
    titleHighlight: string
    subtitle: string
    items: { short: string; name: string; description: string }[]
    marquee: string[]
  }
  process: {
    eyebrow: string
    titleStart: string
    titleHighlight: string
    subtitle: string
    items: { title: string; description: string }[]
  }
  showcase: {
    eyebrow: string
    titleStart: string
    titleHighlight: string
    subtitle: string
    tag: string
    items: { id: string; title: string; description: string; featured?: boolean }[]
  }
  contact: {
    eyebrow: string
    titleStart: string
    titleHighlight: string
    subtitle: string
    details: { id: string; label: string; value: string }[]
    nameLabel: string
    namePlaceholder: string
    emailLabel: string
    emailPlaceholder: string
    companyLabel: string
    companyPlaceholder: string
    messageLabel: string
    messagePlaceholder: string
    submit: string
    note: string
    errName: string
    errEmailRequired: string
    errEmailInvalid: string
    errMessage: string
    successTitle: string
    successText: string
    successAgain: string
  }
  footer: {
    tagline: string
    columns: { title: string; links: { label: string; href: string }[] }[]
    contactTitle: string
    contactText: string
    startProject: string
    rights: string
    engineered: string
  }
}

const bg: Dict = {
  nav: {
    services: 'Услуги',
    why: 'Защо ENIORA',
    technologies: 'Технологии',
    process: 'Процес',
    work: 'Възможности',
    startProject: 'Започни проект',
  },
  hero: {
    eyebrow: 'Корпоративен софтуерен инженеринг',
    titleStart: 'Изграждаме софтуер, който',
    titleHighlight: 'работи под напрежение',
    lead: 'ENIORA проектира и изгражда високопроизводителни .NET системи, мащабируеми архитектури и модерни уеб платформи — стъпили на чист код, доказани подходи и безкомпромисен фокус върху надеждност, сигурност и дългосрочна стойност.',
    ctaStart: 'Започни проект',
    ctaServices: 'Виж услугите',
    badge: 'Проектиран за продукция',
    stats: [
      { value: 'Clean Architecture', label: 'DDD и слоеста архитектура по подразбиране' },
      { value: 'Event-driven', label: 'Съобщения и микроуслуги' },
      { value: '99.9%', label: 'Доставка, ориентирана към ъптайм' },
    ],
  },
  services: {
    eyebrow: 'Какво изграждаме',
    titleStart: 'Услуги, създадени за',
    titleHighlight: 'реална бизнес стойност',
    subtitle:
      'Пълноцикъл софтуерен инженеринг — от единична интеграция до цялостна разпределена платформа. Всяка услуга се доставя по корпоративни стандарти.',
    items: [
      {
        id: 'custom',
        title: 'Разработка на custom софтуер',
        description:
          'Бизнес системи, моделирани спрямо вашата област — не натъпкани в шаблон. Изградени с Clean Architecture и DDD, така че кодът отразява как реално работи бизнесът ви.',
        points: ['Domain-driven design', 'Поддръжаем и тестваем', 'Изграден да се развива'],
      },
      {
        id: 'ecommerce',
        title: 'E-commerce платформи',
        description:
          'Бързи онлайн магазини с фокус върху реализациите — стабилни каталог, checkout и поръчки, които остават бързи и надеждни с растежа на трафика и асортимента.',
        points: ['Каталог и checkout', 'Готов за разплащания', 'Мащабира с търсенето'],
      },
      {
        id: 'integrations',
        title: 'API и системни интеграции',
        description:
          'Свързваме ERP, CRM и външни услуги в единен поток. Проектираме устойчиви интеграции с повторни опити, идемпотентност и ясни договори — без чупливи връзки.',
        points: ['REST и съобщения', 'Устойчиви по дизайн', 'Ясни API договори'],
      },
      {
        id: 'payments',
        title: 'Разплащания и куриерски интеграции',
        description:
          'Сигурни платежни шлюзове и куриерска логистика, вградени директно в операциите ви — от авторизация и webhooks до генериране на товарителници и проследяване.',
        points: ['Сигурни плащания', 'Куриерска логистика', 'Автоматизация чрез webhooks'],
      },
      {
        id: 'microservices',
        title: 'Микроуслуги и backend архитектура',
        description:
          'Event-driven системи, базирани на RabbitMQ и чист EventBus. Независимо разгръщаеми услуги със силни граници и вградена наблюдаемост.',
        points: ['Event-driven', 'Независимо разгръщане', 'Готови за облак'],
      },
      {
        id: 'automation',
        title: 'Admin панели и бизнес автоматизация',
        description:
          'Оперативни табла и автоматизация, които премахват ръчната работа. Роли, фонови задачи и работни потоци, които дават реален контрол над данните.',
        points: ['Контрол на достъпа', 'Автоматизация на потоци', 'Действени табла'],
      },
    ],
  },
  why: {
    eyebrow: 'Защо ENIORA',
    titleStart: 'Разликата е в',
    titleHighlight: 'инженеринга',
    subtitle:
      'Всеки може да достави функции. Ние изграждаме софтуер, който остава бърз, сигурен и поддръжаем дълго след старта — качествата, които определят реалната цена на притежание.',
    statLabel1: 'Пълна собственост на кода — за вас',
    statLabel2: 'Толеранс към технически дълг',
    statValue2: 'Нула',
    items: [
      {
        id: 'quality',
        title: 'Премиум качество',
        description:
          'Инженеринг на високо ниво — ревюиран, тестван и документиран. Софтуер, който усещате обмислен във всеки детайл.',
      },
      {
        id: 'scalable',
        title: 'Мащабируема архитектура',
        description:
          'Системи, проектирани да растат. Ясни граници, event-driven комуникация и stateless услуги, които мащабират хоризонтално без пренаписване.',
      },
      {
        id: 'clean',
        title: 'Чист код',
        description:
          'Четим, последователен и осмислен. Clean Architecture и DDD изолират бизнес логиката, така че кодът остава разбираем с растежа.',
      },
      {
        id: 'performance',
        title: 'Производителност на първо място',
        description:
          'Високопроизводителен .NET, ефективни заявки и обмислено кеширане. Измерваме, профилираме и оптимизираме там, където има значение.',
      },
      {
        id: 'security',
        title: 'Фокус върху сигурността',
        description:
          'Сигурността е изискване, не добавка — коректна автентикация, оторизация, валидация и безопасна работа с чувствителни данни.',
      },
      {
        id: 'maintain',
        title: 'Дългосрочна поддръжаемост',
        description:
          'Изграждаме за годините след старта: ясна структура, автоматизирани тестове и CI/CD-готова доставка, които пазят цената на промяната ниска.',
      },
    ],
  },
  tech: {
    eyebrow: 'Технологиите',
    titleStart: 'Модерна, доказана',
    titleHighlight: 'технологична основа',
    subtitle:
      'Избираме технологии за надеждност и дълголетие — фокусиран стек, който познаваме в дълбочина и прилагаме с дисциплина, вместо да гоним моди.',
    items: [
      { short: '.NET', name: '.NET / ASP.NET Core', description: 'Високопроизводителен backend' },
      { short: 'Vue', name: 'Vue 3', description: 'Реактивен, композируем frontend' },
      { short: 'Q', name: 'Quasar', description: 'Корпоративна UI рамка' },
      { short: 'TS', name: 'TypeScript', description: 'Типово-безопасен, мащабируем код' },
      { short: 'SQL', name: 'SQL Server', description: 'Надеждна релационна база' },
      { short: 'PG', name: 'PostgreSQL', description: 'Мощна open-source база' },
      { short: 'MQ', name: 'RabbitMQ', description: 'Устойчив брокер на съобщения' },
      { short: '⬢', name: 'Docker', description: 'Контейнеризирана доставка' },
    ],
    marquee: [
      '.NET',
      'ASP.NET Core',
      'Vue 3',
      'Quasar',
      'TypeScript',
      'SQL Server',
      'PostgreSQL',
      'RabbitMQ',
      'Docker',
      'Clean Architecture',
      'DDD',
      'Микроуслуги',
      'Event-driven',
      'CI/CD',
    ],
  },
  process: {
    eyebrow: 'Как работим',
    titleStart: 'Дисциплиниран процес,',
    titleHighlight: 'от край до край',
    subtitle:
      'Прозрачен път от идея до продукция и след това — всеки етап е планиран, комуникиран и изпълнен на ниво, на което можете да разчитате.',
    items: [
      {
        title: 'Откриване',
        description:
          'Картографираме областта, целите и ограниченията — превръщаме бизнес проблема в ясни, приоритизирани изисквания.',
      },
      {
        title: 'Архитектура',
        description:
          'Проектираме системата: граници, модел на данните, интеграции и стратегия за мащабиране — документирани преди първия ред код.',
      },
      {
        title: 'UI / UX',
        description:
          'Интерфейси за яснота и скорост — потоци и визуален дизайн, които пасват на начина, по който работят потребителите ви.',
      },
      {
        title: 'Разработка',
        description:
          'Итеративна доставка с Clean Architecture, code review и автоматизирани тестове. Виждате работещ софтуер рано и често.',
      },
      {
        title: 'Интеграция',
        description:
          'Разплащания, куриери, ERP и външни API, свързани с устойчиви, добре тествани връзки и ясни договори.',
      },
      {
        title: 'Внедряване',
        description:
          'Контейнеризирани, CI/CD-готови релийзи към облак или on-prem — повторяеми, наблюдаеми и безопасни за пускане.',
      },
      {
        title: 'Поддръжка',
        description:
          'Непрекъснат мониторинг, поддръжка и развитие. Оставаме ангажирани с производителността, сигурността и стабилността.',
      },
    ],
  },
  showcase: {
    eyebrow: 'Възможности',
    titleStart: 'Какво може да изгради',
    titleHighlight: 'ENIORA за вас',
    subtitle:
      'От платформи към клиента до системите, които работят тихо зад кулисите — един партньор за софтуера, на който разчита бизнесът ви.',
    tag: 'Най-търсено',
    items: [
      {
        id: 'store',
        title: 'Онлайн магазини',
        description:
          'Цялостни e-commerce платформи с каталог, количка, checkout, плащания и управление на поръчки — бързи, сигурни и готови да мащабират.',
        featured: true,
      },
      {
        id: 'system',
        title: 'Вътрешни бизнес системи',
        description: 'Приложения, които дигитализират и оптимизират ключовите операции.',
      },
      {
        id: 'crm',
        title: 'CRM-подобни системи',
        description: 'Платформи за клиенти, лийдове и взаимоотношения, съобразени с вашия процес.',
      },
      {
        id: 'link',
        title: 'Системни интеграции',
        description: 'Надеждни мостове между ERP, CRM, платежни и куриерски услуги.',
      },
      {
        id: 'dashboard',
        title: 'Табла и репортинг',
        description: 'Анализи и отчети в реално време, които превръщат данните в решения.',
      },
      {
        id: 'bot',
        title: 'Инструменти за автоматизация',
        description: 'Фонови задачи и потоци, които премахват повтарящата се ръчна работа.',
      },
      {
        id: 'api',
        title: 'API и услуги',
        description:
          'Добре документирани, сигурни API и микроуслуги, на които други системи могат да разчитат.',
      },
    ],
  },
  contact: {
    eyebrow: 'Започни проект',
    titleStart: 'Нека изградим нещо',
    titleHighlight: 'създадено да трае',
    subtitle:
      'Разкажете ни какво планирате — нова платформа, критична интеграция или система, която трябва да мащабира. Ще отговорим с ясна и честна оценка как ENIORA може да помогне.',
    details: [
      { id: 'mail', label: 'Имейл', value: 'hello@eniora.dev' },
      { id: 'clock', label: 'Време за отговор', value: 'До 1 работен ден' },
      { id: 'location', label: 'Ангажименти', value: 'Дистанционно · Глобално' },
    ],
    nameLabel: 'Име',
    namePlaceholder: 'Вашето пълно име',
    emailLabel: 'Имейл',
    emailPlaceholder: 'you@company.com',
    companyLabel: 'Компания',
    companyPlaceholder: 'Име на компанията (по избор)',
    messageLabel: 'Детайли за проекта',
    messagePlaceholder: 'Разкажете за проекта, целите и сроковете…',
    submit: 'Изпрати съобщение',
    note: 'Третираме информацията ви като поверителна и никога не я споделяме.',
    errName: 'Моля, въведете името си.',
    errEmailRequired: 'Имейлът е задължителен.',
    errEmailInvalid: 'Въведете валиден имейл адрес.',
    errMessage: 'Още малко детайли, моля (поне 10 символа).',
    successTitle: 'Съобщението е получено',
    successText:
      'Благодарим, че се свързахте с ENIORA. Ще прегледаме проекта ви и ще отговорим до един работен ден.',
    successAgain: 'Изпрати ново съобщение',
  },
  footer: {
    tagline:
      'Корпоративен софтуерен инженеринг — високопроизводителни .NET системи, мащабируеми архитектури и модерни уеб платформи, изградени да траят.',
    columns: [
      {
        title: 'Услуги',
        links: [
          { label: 'Custom софтуер', href: '#services' },
          { label: 'E-commerce', href: '#services' },
          { label: 'Интеграции', href: '#services' },
          { label: 'Микроуслуги', href: '#services' },
        ],
      },
      {
        title: 'Компания',
        links: [
          { label: 'Защо ENIORA', href: '#why' },
          { label: 'Технологии', href: '#technologies' },
          { label: 'Процес', href: '#process' },
          { label: 'Възможности', href: '#work' },
        ],
      },
    ],
    contactTitle: 'Свържете се',
    contactText: 'Готови да започнете? Ще се радваме да чуем за проекта.',
    startProject: 'Започни проект',
    rights: 'Всички права запазени.',
    engineered: 'Изградено с прецизност · Clean Architecture · .NET',
  },
}

const en: Dict = {
  nav: {
    services: 'Services',
    why: 'Why ENIORA',
    technologies: 'Technologies',
    process: 'Process',
    work: 'Capabilities',
    startProject: 'Start a Project',
  },
  hero: {
    eyebrow: 'Enterprise Software Engineering',
    titleStart: 'We engineer software that',
    titleHighlight: 'performs under pressure',
    lead: 'ENIORA designs and builds high-performance .NET systems, scalable architectures and modern web platforms — grounded in clean code, proven patterns and an uncompromising focus on reliability, security and long-term value.',
    ctaStart: 'Start a Project',
    ctaServices: 'View Services',
    badge: 'Production-grade by design',
    stats: [
      { value: 'Clean Architecture', label: 'DDD & layered by default' },
      { value: 'Event-driven', label: 'Messaging & microservices' },
      { value: '99.9%', label: 'Uptime-oriented delivery' },
    ],
  },
  services: {
    eyebrow: 'What we build',
    titleStart: 'Services engineered for',
    titleHighlight: 'real business value',
    subtitle:
      'Full-cycle software engineering — from a single integration to a complete distributed platform. Every service we offer is delivered to enterprise standards.',
    items: [
      {
        id: 'custom',
        title: 'Custom Software Development',
        description:
          'Bespoke business systems modelled around your domain — not forced into a template. Built with Clean Architecture and DDD so the code mirrors how your business actually works.',
        points: ['Domain-driven design', 'Maintainable & testable', 'Built to evolve'],
      },
      {
        id: 'ecommerce',
        title: 'E-commerce Platforms',
        description:
          'Fast, conversion-focused online stores with robust catalog, checkout and order flows — engineered to stay quick and reliable as traffic and product range grow.',
        points: ['Catalog & checkout', 'Payment-ready', 'Scales with demand'],
      },
      {
        id: 'integrations',
        title: 'API & System Integrations',
        description:
          'Connect ERPs, CRMs and third-party services into one coherent flow. We design resilient integrations with retries, idempotency and clear contracts — no brittle glue.',
        points: ['REST & messaging', 'Resilient by design', 'Clear API contracts'],
      },
      {
        id: 'payments',
        title: 'Payment & Courier Integrations',
        description:
          'Secure payment gateways and courier logistics wired directly into your operations — from authorization and webhooks to label generation and shipment tracking.',
        points: ['Secure payments', 'Courier logistics', 'Webhook automation'],
      },
      {
        id: 'microservices',
        title: 'Microservices & Backend Architecture',
        description:
          'Event-driven, message-based systems built on RabbitMQ and a clean EventBus. Independently deployable services with strong boundaries and observability built in.',
        points: ['Event-driven', 'Independently deployable', 'Cloud-ready'],
      },
      {
        id: 'automation',
        title: 'Admin Panels & Business Automation',
        description:
          'Operational dashboards and automation that remove manual work. Role-based admin panels, background jobs and workflows that give teams real control over their data.',
        points: ['Role-based access', 'Workflow automation', 'Actionable dashboards'],
      },
    ],
  },
  why: {
    eyebrow: 'Why ENIORA',
    titleStart: 'The difference is in the',
    titleHighlight: 'engineering',
    subtitle:
      'Anyone can ship features. We build software that stays fast, secure and maintainable long after launch — the qualities that decide the real cost of ownership.',
    statLabel1: 'Code ownership handed to you',
    statLabel2: 'Tolerance for technical debt',
    statValue2: 'Zero',
    items: [
      {
        id: 'quality',
        title: 'Premium quality',
        description:
          'Engineering held to a high bar — reviewed, tested and documented. Software that feels considered in every detail, not rushed to a deadline.',
      },
      {
        id: 'scalable',
        title: 'Scalable architecture',
        description:
          'Systems designed to grow. Clear boundaries, event-driven communication and stateless services that scale horizontally without rewrites.',
      },
      {
        id: 'clean',
        title: 'Clean code',
        description:
          'Readable, consistent and intentional. Clean Architecture and DDD keep business logic isolated, so the codebase stays understandable as it grows.',
      },
      {
        id: 'performance',
        title: 'Performance-first',
        description:
          'High-performance .NET, efficient queries and thoughtful caching. We measure, profile and optimize where it actually matters.',
      },
      {
        id: 'security',
        title: 'Security-focused',
        description:
          'Security treated as a requirement, not an afterthought — proper authentication, authorization, validation and safe handling of sensitive data.',
      },
      {
        id: 'maintain',
        title: 'Long-term maintainability',
        description:
          'We build for the years after launch: clear structure, automated tests and CI/CD-ready delivery that keep the cost of change low.',
      },
    ],
  },
  tech: {
    eyebrow: 'The stack',
    titleStart: 'A modern, proven',
    titleHighlight: 'technology foundation',
    subtitle:
      'We choose technology for reliability and longevity — a focused stack we know deeply, applied with discipline rather than chasing trends.',
    items: [
      { short: '.NET', name: '.NET / ASP.NET Core', description: 'High-performance backend runtime' },
      { short: 'Vue', name: 'Vue 3', description: 'Reactive, composable frontend' },
      { short: 'Q', name: 'Quasar', description: 'Enterprise-grade UI framework' },
      { short: 'TS', name: 'TypeScript', description: 'Type-safe, scalable codebases' },
      { short: 'SQL', name: 'SQL Server', description: 'Reliable relational data store' },
      { short: 'PG', name: 'PostgreSQL', description: 'Advanced open-source database' },
      { short: 'MQ', name: 'RabbitMQ', description: 'Resilient message broker' },
      { short: '⬢', name: 'Docker', description: 'Containerized, portable delivery' },
    ],
    marquee: [
      '.NET',
      'ASP.NET Core',
      'Vue 3',
      'Quasar',
      'TypeScript',
      'SQL Server',
      'PostgreSQL',
      'RabbitMQ',
      'Docker',
      'Clean Architecture',
      'DDD',
      'Microservices',
      'Event-driven',
      'CI/CD',
    ],
  },
  process: {
    eyebrow: 'How we work',
    titleStart: 'A disciplined process,',
    titleHighlight: 'end to end',
    subtitle:
      'A transparent path from idea to production and beyond — every stage planned, communicated and built to a standard you can rely on.',
    items: [
      {
        title: 'Discovery',
        description:
          'We map your domain, goals and constraints — turning a business problem into clear, prioritized requirements.',
      },
      {
        title: 'Architecture',
        description:
          'We design the system: boundaries, data model, integrations and scaling strategy, documented before a line of code.',
      },
      {
        title: 'UI / UX',
        description:
          'Interfaces designed for clarity and speed — interaction flows and visual design that fit how your users work.',
      },
      {
        title: 'Development',
        description:
          'Iterative delivery with Clean Architecture, code review and automated tests. You see working software early and often.',
      },
      {
        title: 'Integration',
        description:
          'Payments, couriers, ERPs and external APIs wired in with resilient, well-tested connections and clear contracts.',
      },
      {
        title: 'Deployment',
        description:
          'Containerized, CI/CD-ready releases to cloud or on-prem — repeatable, observable and safe to ship.',
      },
      {
        title: 'Support',
        description:
          'Ongoing monitoring, maintenance and evolution. We stay invested in performance, security and long-term stability.',
      },
    ],
  },
  showcase: {
    eyebrow: 'Capabilities',
    titleStart: 'What ENIORA can',
    titleHighlight: 'build for you',
    subtitle:
      'From customer-facing platforms to the systems that run quietly behind the scenes — a single partner for the software your business depends on.',
    tag: 'Most requested',
    items: [
      {
        id: 'store',
        title: 'Online Stores',
        description:
          'Complete e-commerce platforms with catalog, cart, checkout, payments and order management — fast, secure and ready to scale.',
        featured: true,
      },
      {
        id: 'system',
        title: 'Internal Business Systems',
        description: 'Line-of-business applications that digitize and streamline core operations.',
      },
      {
        id: 'crm',
        title: 'CRM-like Systems',
        description: 'Customer, lead and relationship platforms tailored to your sales process.',
      },
      {
        id: 'link',
        title: 'System Integrations',
        description: 'Reliable bridges between ERPs, CRMs, payment and courier services.',
      },
      {
        id: 'dashboard',
        title: 'Dashboards & Reporting',
        description: 'Real-time analytics and reporting that turn raw data into decisions.',
      },
      {
        id: 'bot',
        title: 'Automation Tools',
        description: 'Background jobs and workflows that eliminate repetitive manual work.',
      },
      {
        id: 'api',
        title: 'APIs & Services',
        description: 'Well-documented, secure APIs and microservices other systems can trust.',
      },
    ],
  },
  contact: {
    eyebrow: 'Start a project',
    titleStart: 'Let’s build something',
    titleHighlight: 'built to last',
    subtitle:
      'Tell us what you’re planning — a new platform, a critical integration, or a system that needs to scale. We’ll respond with a clear, honest assessment of how ENIORA can help.',
    details: [
      { id: 'mail', label: 'Email', value: 'hello@eniora.dev' },
      { id: 'clock', label: 'Response time', value: 'Within 1 business day' },
      { id: 'location', label: 'Engagements', value: 'Remote · Worldwide' },
    ],
    nameLabel: 'Name',
    namePlaceholder: 'Your full name',
    emailLabel: 'Email',
    emailPlaceholder: 'you@company.com',
    companyLabel: 'Company',
    companyPlaceholder: 'Company name (optional)',
    messageLabel: 'Project details',
    messagePlaceholder: 'Tell us about your project, goals and timeline…',
    submit: 'Send message',
    note: 'We treat your information as confidential and never share it.',
    errName: 'Please tell us your name.',
    errEmailRequired: 'An email is required.',
    errEmailInvalid: 'Enter a valid email address.',
    errMessage: 'A few more details, please (10+ characters).',
    successTitle: 'Message received',
    successText:
      'Thank you for reaching out to ENIORA. We’ll review your project and get back to you within one business day.',
    successAgain: 'Send another message',
  },
  footer: {
    tagline:
      'Enterprise software engineering — high-performance .NET systems, scalable architectures and modern web platforms, built to last.',
    columns: [
      {
        title: 'Services',
        links: [
          { label: 'Custom Software', href: '#services' },
          { label: 'E-commerce', href: '#services' },
          { label: 'Integrations', href: '#services' },
          { label: 'Microservices', href: '#services' },
        ],
      },
      {
        title: 'Company',
        links: [
          { label: 'Why ENIORA', href: '#why' },
          { label: 'Technologies', href: '#technologies' },
          { label: 'Process', href: '#process' },
          { label: 'Capabilities', href: '#work' },
        ],
      },
    ],
    contactTitle: 'Get in touch',
    contactText: 'Ready to start? We’d love to hear about it.',
    startProject: 'Start a Project',
    rights: 'All rights reserved.',
    engineered: 'Engineered with precision · Clean Architecture · .NET',
  },
}

export const translations: Record<Lang, Dict> = { bg, en }
