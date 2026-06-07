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
    lead2: string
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
    items: { id: string; title: string; description: string }[]
  }
  audience: {
    eyebrow: string
    titleStart: string
    titleHighlight: string
    items: { id: string; title: string; desc: string }[]
  }
  boundaries: {
    eyebrow: string
    titleStart: string
    titleHighlight: string
    items: string[]
  }
  faq: {
    eyebrow: string
    titleStart: string
    titleHighlight: string
    subtitle: string
    items: { q: string; a: string }[]
  }
  contact: {
    eyebrow: string
    titleStart: string
    titleHighlight: string
    subtitle: string
    details: { id: string; label: string; value: string; href?: string }[]
    nameLabel: string
    namePlaceholder: string
    emailLabel: string
    emailPlaceholder: string
    phoneLabel: string
    phonePlaceholder: string
    companyLabel: string
    companyPlaceholder: string
    messageLabel: string
    messagePlaceholder: string
    submit: string
    sending: string
    note: string
    errName: string
    errEmailRequired: string
    errEmailInvalid: string
    errPhone: string
    errPhoneInvalid: string
    errMessage: string
    errSend: string
    errLimit: string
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
    eyebrow: 'БЕЗ ШАБЛОНИ. БЕЗ ОГРАНИЧЕНИЯ.',
    titleStart: 'Изграждаме уеб сайтове, бизнес приложения и софтуерни архитектури, създадени да издържат',
    titleHighlight: 'там, където други достигат границите си',
    lead: 'Създаваме софтуер, който се адаптира към вашия бизнес, а не обратното.',
    lead2: 'Всеки проект се разработва със собствен програмен код, съобразен с вашите цели, процеси и бъдещо развитие.',
    ctaStart: 'Започни проект',
    ctaServices: 'Виж услугите',
    badge: 'Проектиран за продукция',
    stats: [
      { value: 'Собствено решение', label: 'Софтуер, който се развива заедно с бизнеса ви.' },
      { value: 'Пълен контрол', label: 'Съобразено с начина, по който работите.' },
      {
        value: 'Стабилност без компромиси',
        label: 'Проектирано за високи изисквания и реално натоварване.',
      },
    ],
  },
  services: {
    eyebrow: 'Какво изграждаме',
    titleStart: 'Услуги, създадени за',
    titleHighlight: 'реална бизнес стойност',
    subtitle:
      'От единична интеграция до цялостна платформа - изградено по високи стандарти.',
    items: [
      {
        id: 'custom',
        title: 'Софтуер по поръчка',
        description:
          'Създаваме софтуерни решения, съобразени с вашите цели, процеси и начин на работа - от малки бизнес приложения до мащабни корпоративни системи.',
        points: ['По ваши изисквания', 'Без готови ограничения', 'Подготвено за растеж'],
      },
      {
        id: 'web',
        title: 'Уеб платформи и онлайн присъствие',
        description:
          'Изграждаме модерни уебсайтове, клиентски портали, онлайн платформи и дигитални продукти, които съчетават висока производителност, отлично потребителско изживяване и дългосрочна надеждност.',
        points: ['Модерен дизайн', 'Бърза работа', 'Готово за развитие'],
      },
      {
        id: 'ecommerce',
        title: 'Онлайн магазини',
        description:
          'Разработваме онлайн магазини и платформи за електронна търговия, създадени да осигурят безпроблемно пазаруване, ефективно управление и устойчив растеж.',
        points: ['Повече продажби', 'Сигурни плащания', 'Мащабируемо решение'],
      },
      {
        id: 'integrations',
        title: 'Интеграции и автоматизация',
        description:
          'Свързваме системи, услуги и процеси в единна екосистема, която намалява ръчната работа и подобрява ефективността на бизнеса.',
        points: ['Свързани системи', 'Автоматизирани процеси', 'По-висока ефективност'],
      },
      {
        id: 'systems',
        title: 'Бизнес системи и вътрешни платформи',
        description:
          'Разработваме решения за управление, анализ и оптимизация на процесите - от административни панели до специализирани бизнес системи.',
        points: ['Пълен контрол', 'Реални данни', 'По-добри решения'],
      },
      {
        id: 'architecture',
        title: 'Архитектура и дългосрочно развитие',
        description:
          'Проектираме решения с мисъл за бъдещето, така че системите да останат стабилни, сигурни и готови за развитие с растежа на вашите нужди.',
        points: ['Надеждна основа', 'Сигурност', 'Дългосрочна стойност'],
      },
    ],
  },
  why: {
    eyebrow: 'Защо ENIORA',
    titleStart: 'Стабилни основи.',
    titleHighlight: 'Устойчиви решения.',
    subtitle:
      'Изграждаме софтуер, който остава бърз, сигурен и поддръжаем дълго след старта.',
    statLabel1: 'Пълна собственост върху софтуера и данните ви',
    statLabel2: 'без скрити компромиси',
    statValue2: 'Ясни решения',
    items: [
      {
        id: 'quality',
        title: 'Премиум качество',
        description:
          'Софтуер, създаден специално за вас - със собствен код, ясна структура и внимание към всеки детайл.',
      },
      {
        id: 'scalable',
        title: 'Мащабируема архитектура',
        description: 'Системи, проектирани да растат - без пренаписване.',
      },
      {
        id: 'value',
        title: 'Реален бизнес фокус',
        description: 'Започваме от целта ви, не от технологията.',
      },
      {
        id: 'performance',
        title: 'Производителност на първо място',
        description: 'Бърза и надеждна работа дори при растеж на натоварването.',
      },
      {
        id: 'security',
        title: 'Фокус върху сигурността',
        description: 'Сигурността е изискване, не добавка накрая.',
      },
      {
        id: 'maintain',
        title: 'Дългосрочна поддръжаемост',
        description: 'Чиста структура и тестове - ниска цена на промяната.',
      },
    ],
  },
  tech: {
    eyebrow: 'Технологиите',
    titleStart: 'Модерна, доказана',
    titleHighlight: 'технологична основа',
    subtitle:
      'Скалируем, качествен софтуер с доказани технологии - бърз, сигурен и готов да расте.',
    items: [
      {
        short: '.NET',
        name: '.NET / ASP.NET Core',
        description: 'Бърз и надежден backend, който издържа голямо натоварване.',
      },
      {
        short: 'Bl',
        name: 'Blazor',
        description: 'Интерактивен уеб на C# - единен език за целия екип.',
      },
      {
        short: 'Rz',
        name: 'Razor',
        description: 'Бързи, server-rendered страници в .NET.',
      },
      {
        short: 'Vue',
        name: 'Vue 3',
        description: 'Модерен интерфейс, който потребителите усещат бърз и отзивчив.',
      },
      {
        short: 'Re',
        name: 'React',
        description: 'Гъвкав, популярен frontend за модерни интерфейси.',
      },
      {
        short: 'Ng',
        name: 'Angular',
        description: 'Структуриран frontend за големи, сложни приложения.',
      },
      {
        short: 'Q',
        name: 'Quasar',
        description: 'Изглежда и работи отлично на телефон, таблет и компютър.',
      },
      {
        short: 'TS',
        name: 'TypeScript',
        description: 'По-малко грешки и по-предвидим, сигурен код.',
      },
      {
        short: 'SQL',
        name: 'SQL Server',
        description: 'Сигурно и надеждно съхранение на вашите данни.',
      },
      {
        short: 'PG',
        name: 'PostgreSQL',
        description: 'Мощна база данни без лицензни разходи.',
      },
      {
        short: 'MQ',
        name: 'RabbitMQ',
        description: 'Частите на системата обменят данни надеждно, без загуби.',
      },
      {
        short: 'Rd',
        name: 'Redis',
        description: 'Светкавично кеширане за по-бързо зареждане.',
      },
      {
        short: '⬢',
        name: 'Docker',
        description: 'Еднакво поведение навсякъде - от теста до реалната работа.',
      },
      {
        short: 'K8s',
        name: 'Kubernetes',
        description: 'Автоматично мащабиране, когато потребителите станат повече.',
      },
      {
        short: 'µ',
        name: 'Микроуслуги',
        description: 'Системата е от независими части, които растат поотделно.',
      },
      {
        short: 'API',
        name: 'REST & API',
        description: 'Лесно свързване с други системи, приложения и услуги.',
      },
    ],
    marquee: [
      '.NET',
      'ASP.NET Core',
      'Blazor',
      'Razor',
      'Vue 3',
      'React',
      'Angular',
      'Quasar',
      'TypeScript',
      'SQL Server',
      'PostgreSQL',
      'RabbitMQ',
      'Redis',
      'Docker',
      'Kubernetes',
      'Микроуслуги',
      'REST API',
      'CI/CD',
    ],
  },
  process: {
    eyebrow: 'Как работим',
    titleStart: 'Дисциплиниран процес,',
    titleHighlight: 'от край до край',
    subtitle: 'Прозрачен път от идея до продукция - и след това.',
    items: [
      {
        title: 'Откриване',
        description: 'Превръщаме целта в ясни, приоритизирани изисквания.',
      },
      {
        title: 'Архитектура',
        description: 'Проектираме системата преди първия ред код.',
      },
      {
        title: 'UI / UX',
        description: 'Интерфейси за яснота и скорост.',
      },
      {
        title: 'Разработка',
        description: 'Итеративно, с тестове и code review.',
      },
      {
        title: 'Интеграция',
        description: 'Свързваме плащания, куриери, ERP и API.',
      },
      {
        title: 'Внедряване',
        description: 'Контейнеризирани, CI/CD-готови релийзи.',
      },
      {
        title: 'Поддръжка',
        description: 'Мониторинг, поддръжка и развитие след старта.',
      },
    ],
  },
  audience: {
    eyebrow: 'За кого',
    titleStart: 'За кого е',
    titleHighlight: 'ENIORA',
    items: [
      {
        id: 'startups',
        title: 'Стартиращи бизнеси',
        desc: 'Бърз старт с основа, готова да расте.',
      },
      {
        id: 'smb',
        title: 'Малки и средни компании',
        desc: 'Софтуер, който расте заедно с вас.',
      },
      {
        id: 'ecommerce',
        title: 'Онлайн магазини',
        desc: 'Бързи и сигурни решения за продажби онлайн.',
      },
      {
        id: 'professionals',
        title: 'Професионалисти и брандове',
        desc: 'Сайтове и платформи, които представят бизнеса ви.',
      },
      {
        id: 'multisystem',
        title: 'Компании с множество системи',
        desc: 'Свързваме всичко в една екосистема.',
      },
      {
        id: 'manual',
        title: 'Бизнеси с ръчни процеси',
        desc: 'Автоматизираме рутината и пестим време.',
      },
    ],
  },
  boundaries: {
    eyebrow: 'Прозрачност',
    titleStart: 'Какво',
    titleHighlight: 'НЕ правим',
    items: [
      'Не продаваме готови шаблони като система по поръчка.',
      'Не предлагаме универсални решения за уникални проблеми.',
      'Не обещаваме невъзможни срокове само за да започнем.',
    ],
  },
  faq: {
    eyebrow: 'Въпроси',
    titleStart: 'Често задавани',
    titleHighlight: 'въпроси',
    subtitle: 'Кратки отговори на най-честите въпроси. Имате друг - просто ни пишете.',
    items: [
      {
        q: 'Какви сайтове и софтуер изработвате?',
        a: 'Всичко - от визитки, портфолио и едностранични (landing) сайтове до онлайн магазини, бизнес системи, интеграции и софтуер по поръчка.',
      },
      {
        q: 'С какво се различавате от останалите?',
        a: 'Не работим с готови, тромави платформи - създаваме всичко от нулата със собствен, оптимизиран и мащабируем код. Затова сайтът ви е по-бърз, по-лесен за поддръжка и не плащате месечни абонаменти за чужд софтуер. И най-важното: със собствен код можете да интегрирате практически всичко - имате гъвкаво решение, а не платформа в окови.',
      },
      {
        q: 'Работите ли с малки проекти и частни лица?',
        a: 'Да. Изработваме и малки сайтове, дори от по 1 страница - решението се мащабира спрямо нуждите и бюджета ви.',
      },
      {
        q: 'Колко струва изработката?',
        a: 'Зависи от обхвата и функционалностите. Свържете се с нас за безплатна оценка, без ангажимент.',
      },
      {
        q: 'За колко време ще е готов проектът ми?',
        a: 'Малките сайтове - обикновено за няколко дни; по-големите системи - според обхвата. Даваме ясен срок след кратко обсъждане.',
      },
      {
        q: 'Получавам ли собственост върху кода и данните?',
        a: 'Да - целият код и всички данни са изцяло ваши. Не оставате обвързани с нас и можете да продължите с когото пожелаете.',
      },
      {
        q: 'Предлагате ли поддръжка след пускане?',
        a: 'Да - поддръжка, обновления и развитие на проекта и след старта.',
      },
    ],
  },
  showcase: {
    eyebrow: 'Възможности',
    titleStart: 'Какво може да изгради',
    titleHighlight: 'ENIORA за вас',
    subtitle:
      'От малки сайтове до сложни системи - решение по вашите нужди, не готов шаблон.',
    items: [
      {
        id: 'store',
        title: 'Онлайн магазини',
        description: 'Бързи и сигурни e-commerce платформи.',
      },
      {
        id: 'corporate',
        title: 'Фирмени сайтове',
        description: 'Представителни сайтове, които изграждат доверие.',
      },
      {
        id: 'portfolio',
        title: 'Портфолио сайтове',
        description: 'Стилни сайтове за вашата работа и услуги.',
      },
      {
        id: 'system',
        title: 'Вътрешни бизнес системи',
        description: 'Приложения, които улесняват ежедневните операции.',
      },
      {
        id: 'crm',
        title: 'CRM системи',
        description: 'Клиенти, контакти и продажби на едно място.',
      },
      {
        id: 'integrations',
        title: 'Интеграции между системи',
        description: 'Свързваме различни системи да работят като едно.',
      },
      {
        id: 'dashboard',
        title: 'Табла и репортинг',
        description: 'Анализи в реално време за бързи решения.',
      },
      {
        id: 'automation',
        title: 'Автоматизация',
        description: 'Премахваме повтарящата се ръчна работа.',
      },
      {
        id: 'api',
        title: 'API платформи и интеграционни слоеве',
        description: 'Стабилни API и слоеве за свързване между системи.',
      },
    ],
  },
  contact: {
    eyebrow: 'Започни проект',
    titleStart: 'Нека дадем живот на',
    titleHighlight: 'вашата идея',
    subtitle: 'Разкажете накратко какво планирате - ще отговорим с ясна, честна оценка.',
    details: [
      { id: 'phone', label: 'Телефон', value: '0894 434 762', href: 'tel:+359894434762' },
      {
        id: 'viber',
        label: 'Viber',
        value: '0894 434 762',
        href: 'viber://chat?number=%2B359894434762',
      },
      {
        id: 'mail',
        label: 'Имейл',
        value: 'office.eniora@gmail.com',
        href: 'mailto:office.eniora@gmail.com',
      },
    ],
    nameLabel: 'Име',
    namePlaceholder: 'Вашето име',
    emailLabel: 'Имейл',
    emailPlaceholder: 'you@company.com',
    phoneLabel: 'Телефон',
    phonePlaceholder: '08XX XXX XXX',
    companyLabel: 'Компания',
    companyPlaceholder: 'Име на компанията (по избор)',
    messageLabel: 'Детайли за проекта',
    messagePlaceholder: 'Накратко за проекта и целите…',
    submit: 'Изпрати съобщение',
    sending: 'Изпращане…',
    note: 'Информацията ви е поверителна.',
    errName: 'Моля, въведете името си.',
    errEmailRequired: 'Имейлът е задължителен.',
    errEmailInvalid: 'Въведете валиден имейл адрес.',
    errPhone: 'Моля, въведете телефон.',
    errPhoneInvalid: 'Въведете валиден телефонен номер.',
    errMessage: 'Още малко детайли, моля (поне 10 символа).',
    errSend: 'Нещо се обърка. Опитайте пак или ни пишете директно на имейл.',
    errLimit: 'Достигнахте лимита за съобщения от този браузър. Опитайте по-късно или ни пишете директно на телефон/имейл.',
    successTitle: 'Съобщението е получено',
    successText:
      'Благодарим, че се свързахте с ENIORA. Ще прегледаме проекта ви и ще отговорим до един работен ден.',
    successAgain: 'Изпрати ново съобщение',
  },
  footer: {
    tagline: 'Софтуер по поръчка, създаден за дългосрочна стойност, надеждност и растеж.',
    columns: [
      {
        title: 'Услуги',
        links: [
          { label: 'Софтуер по поръчка', href: '#services' },
          { label: 'Уеб платформи', href: '#services' },
          { label: 'Онлайн магазини', href: '#services' },
          { label: 'Интеграции и автоматизация', href: '#services' },
          { label: 'Бизнес системи', href: '#services' },
          { label: 'Архитектура и развитие', href: '#services' },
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
    eyebrow: 'NO TEMPLATES. NO LIMITS.',
    titleStart: 'We build websites, business apps and software architectures designed to endure',
    titleHighlight: 'where others hit their limits',
    lead: 'We create software that adapts to your business, not the other way around.',
    lead2: 'Every project is developed with its own custom code, tailored to your goals, processes and future growth.',
    ctaStart: 'Start a Project',
    ctaServices: 'View Services',
    badge: 'Production-grade by design',
    stats: [
      { value: 'Your own solution', label: 'Software that evolves with your business.' },
      { value: 'Full control', label: 'Tailored to the way you work.' },
      {
        value: 'Stability without compromise',
        label: 'Built for high demands and real load.',
      },
    ],
  },
  services: {
    eyebrow: 'What we build',
    titleStart: 'Services engineered for',
    titleHighlight: 'real business value',
    subtitle:
      'From a single integration to a complete platform - built to a high standard.',
    items: [
      {
        id: 'custom',
        title: 'Custom Software',
        description:
          'We create software solutions tailored to your goals, processes and way of working - from small business apps to large enterprise systems.',
        points: ['Built to your requirements', 'No off-the-shelf limits', 'Ready to grow'],
      },
      {
        id: 'web',
        title: 'Web Platforms & Online Presence',
        description:
          'We build modern websites, client portals, online platforms and digital products that combine high performance, great user experience and long-term reliability.',
        points: ['Modern design', 'Fast performance', 'Ready to evolve'],
      },
      {
        id: 'ecommerce',
        title: 'Online Stores',
        description:
          'We develop online stores and e-commerce platforms built for seamless shopping, efficient management and sustainable growth.',
        points: ['More sales', 'Secure payments', 'Scalable solution'],
      },
      {
        id: 'integrations',
        title: 'Integrations & Automation',
        description:
          'We connect systems, services and processes into one ecosystem that reduces manual work and improves business efficiency.',
        points: ['Connected systems', 'Automated processes', 'Higher efficiency'],
      },
      {
        id: 'systems',
        title: 'Business Systems & Internal Platforms',
        description:
          'We build solutions for managing, analyzing and optimizing processes - from admin panels to specialized business systems.',
        points: ['Full control', 'Real data', 'Better decisions'],
      },
      {
        id: 'architecture',
        title: 'Architecture & Long-term Growth',
        description:
          'We design with the future in mind, so systems stay stable, secure and ready to evolve as your needs grow.',
        points: ['Reliable foundation', 'Security', 'Long-term value'],
      },
    ],
  },
  why: {
    eyebrow: 'Why ENIORA',
    titleStart: 'Solid foundations.',
    titleHighlight: 'Resilient solutions.',
    subtitle:
      'We build software that stays fast, secure and maintainable long after launch.',
    statLabel1: 'Full ownership of your software and data',
    statLabel2: 'no hidden compromises',
    statValue2: 'Clear decisions',
    items: [
      {
        id: 'quality',
        title: 'Premium quality',
        description:
          'Software built specifically for you - with its own code, clear structure and attention to every detail.',
      },
      {
        id: 'scalable',
        title: 'Scalable architecture',
        description: 'Systems designed to grow - without rewrites.',
      },
      {
        id: 'value',
        title: 'Real business focus',
        description: 'We start from your goal, not the tech.',
      },
      {
        id: 'performance',
        title: 'Performance-first',
        description: 'Fast, reliable performance even as load grows.',
      },
      {
        id: 'security',
        title: 'Security-focused',
        description: 'Security is a requirement, not an afterthought.',
      },
      {
        id: 'maintain',
        title: 'Long-term maintainability',
        description: 'Clean structure and tests - a low cost of change.',
      },
    ],
  },
  tech: {
    eyebrow: 'The stack',
    titleStart: 'A modern, proven',
    titleHighlight: 'technology foundation',
    subtitle:
      'Scalable, quality software with proven technologies - fast, secure and ready to grow.',
    items: [
      {
        short: '.NET',
        name: '.NET / ASP.NET Core',
        description: 'A fast, reliable backend that handles heavy load.',
      },
      {
        short: 'Bl',
        name: 'Blazor',
        description: 'Interactive web in C# - one language across the team.',
      },
      {
        short: 'Rz',
        name: 'Razor',
        description: 'Fast, server-rendered pages in .NET.',
      },
      {
        short: 'Vue',
        name: 'Vue 3',
        description: 'A modern interface that feels fast and responsive.',
      },
      {
        short: 'Re',
        name: 'React',
        description: 'A flexible, popular frontend for modern interfaces.',
      },
      {
        short: 'Ng',
        name: 'Angular',
        description: 'A structured frontend for large, complex apps.',
      },
      {
        short: 'Q',
        name: 'Quasar',
        description: 'Looks and works great on phone, tablet and desktop.',
      },
      {
        short: 'TS',
        name: 'TypeScript',
        description: 'Fewer bugs and safer, more predictable code.',
      },
      {
        short: 'SQL',
        name: 'SQL Server',
        description: 'Secure, dependable storage for your data.',
      },
      {
        short: 'PG',
        name: 'PostgreSQL',
        description: 'A powerful database with no licensing costs.',
      },
      {
        short: 'MQ',
        name: 'RabbitMQ',
        description: 'Parts of the system exchange data reliably, with nothing lost.',
      },
      {
        short: 'Rd',
        name: 'Redis',
        description: 'Lightning-fast caching for quicker load times.',
      },
      {
        short: '⬢',
        name: 'Docker',
        description: 'The same behaviour everywhere - from test to production.',
      },
      {
        short: 'K8s',
        name: 'Kubernetes',
        description: 'Automatic scaling as your traffic grows.',
      },
      {
        short: 'µ',
        name: 'Microservices',
        description: 'Built from independent parts that grow separately.',
      },
      {
        short: 'API',
        name: 'REST & API',
        description: 'Easy to connect with other systems, apps and services.',
      },
    ],
    marquee: [
      '.NET',
      'ASP.NET Core',
      'Blazor',
      'Razor',
      'Vue 3',
      'React',
      'Angular',
      'Quasar',
      'TypeScript',
      'SQL Server',
      'PostgreSQL',
      'RabbitMQ',
      'Redis',
      'Docker',
      'Kubernetes',
      'Microservices',
      'REST API',
      'CI/CD',
    ],
  },
  process: {
    eyebrow: 'How we work',
    titleStart: 'A disciplined process,',
    titleHighlight: 'end to end',
    subtitle: 'A transparent path from idea to production - and beyond.',
    items: [
      {
        title: 'Discovery',
        description: 'We turn your goal into clear, prioritized requirements.',
      },
      {
        title: 'Architecture',
        description: 'We design the system before a line of code.',
      },
      {
        title: 'UI / UX',
        description: 'Interfaces designed for clarity and speed.',
      },
      {
        title: 'Development',
        description: 'Iterative, with tests and code review.',
      },
      {
        title: 'Integration',
        description: 'We wire in payments, couriers, ERPs and APIs.',
      },
      {
        title: 'Deployment',
        description: 'Containerized, CI/CD-ready releases.',
      },
      {
        title: 'Support',
        description: 'Monitoring, maintenance and evolution after launch.',
      },
    ],
  },
  audience: {
    eyebrow: 'Who it’s for',
    titleStart: 'Who ENIORA is',
    titleHighlight: 'built for',
    items: [
      {
        id: 'startups',
        title: 'Startups',
        desc: 'A fast start on a foundation ready to grow.',
      },
      {
        id: 'smb',
        title: 'Small & medium companies',
        desc: 'Software that grows together with you.',
      },
      {
        id: 'ecommerce',
        title: 'Online stores',
        desc: 'Fast, secure solutions for selling online.',
      },
      {
        id: 'professionals',
        title: 'Professionals & brands',
        desc: 'Sites and platforms that present your business.',
      },
      {
        id: 'multisystem',
        title: 'Companies with multiple systems',
        desc: 'We connect everything into one ecosystem.',
      },
      {
        id: 'manual',
        title: 'Businesses with manual processes',
        desc: 'We automate the routine and save time.',
      },
    ],
  },
  boundaries: {
    eyebrow: 'Transparency',
    titleStart: 'What we',
    titleHighlight: 'don’t do',
    items: [
      'We don’t sell ready-made templates as custom systems.',
      'We don’t offer one-size-fits-all solutions for unique problems.',
      'We don’t promise impossible deadlines just to start.',
    ],
  },
  faq: {
    eyebrow: 'Questions',
    titleStart: 'Frequently asked',
    titleHighlight: 'questions',
    subtitle: 'Quick answers to the most common questions. Got another - just message us.',
    items: [
      {
        q: 'What websites and software do you build?',
        a: 'Everything - from business cards, portfolios and single-page (landing) sites to online stores, business systems, integrations and custom software.',
      },
      {
        q: 'What makes you different from the rest?',
        a: 'We don’t use ready-made, clunky platforms - we build everything from scratch with our own custom, optimized and scalable code. That makes your site faster, easier to maintain, with no monthly subscription fees. Most importantly: with custom code you can integrate practically anything - you get a flexible solution, not a platform in shackles.',
      },
      {
        q: 'Do you work with small projects and individuals?',
        a: 'Yes. We build small sites too, even single-page ones - the solution scales to your needs and budget.',
      },
      {
        q: 'How much does it cost?',
        a: 'It depends on the scope and features. Contact us for a free, no-commitment estimate.',
      },
      {
        q: 'How long will my project take?',
        a: 'Small sites - usually within a few days; larger systems - depending on scope. We give a clear timeline after a short chat.',
      },
      {
        q: 'Do I own the code and data?',
        a: 'Yes - all the code and data are fully yours. You are never tied to us and can continue with anyone you choose.',
      },
      {
        q: 'Do you offer support after launch?',
        a: 'Yes - support, updates and ongoing development after launch.',
      },
    ],
  },
  showcase: {
    eyebrow: 'Capabilities',
    titleStart: 'What ENIORA can',
    titleHighlight: 'build for you',
    subtitle:
      'From small sites to complex systems - a solution for your needs, not a template.',
    items: [
      {
        id: 'store',
        title: 'Online Stores',
        description: 'Fast, secure e-commerce platforms.',
      },
      {
        id: 'corporate',
        title: 'Corporate Websites',
        description: 'Polished websites that build trust.',
      },
      {
        id: 'portfolio',
        title: 'Portfolio Sites',
        description: 'Stylish sites for your work and services.',
      },
      {
        id: 'system',
        title: 'Internal Business Systems',
        description: 'Apps that simplify your day-to-day operations.',
      },
      {
        id: 'crm',
        title: 'CRM Systems',
        description: 'Customers, contacts and sales in one place.',
      },
      {
        id: 'integrations',
        title: 'System Integrations',
        description: 'We connect different systems to work as one.',
      },
      {
        id: 'dashboard',
        title: 'Dashboards & Reporting',
        description: 'Real-time analytics for fast decisions.',
      },
      {
        id: 'automation',
        title: 'Automation',
        description: 'We remove repetitive manual work.',
      },
      {
        id: 'api',
        title: 'API platforms & integration layers',
        description: 'Solid APIs and layers that connect systems.',
      },
    ],
  },
  contact: {
    eyebrow: 'Start a project',
    titleStart: 'Let’s bring your',
    titleHighlight: 'idea to life',
    subtitle: 'Tell us briefly what you’re planning - we’ll reply with a clear, honest assessment.',
    details: [
      { id: 'phone', label: 'Phone', value: '0894 434 762', href: 'tel:+359894434762' },
      {
        id: 'viber',
        label: 'Viber',
        value: '0894 434 762',
        href: 'viber://chat?number=%2B359894434762',
      },
      {
        id: 'mail',
        label: 'Email',
        value: 'office.eniora@gmail.com',
        href: 'mailto:office.eniora@gmail.com',
      },
    ],
    nameLabel: 'Name',
    namePlaceholder: 'Your name',
    emailLabel: 'Email',
    emailPlaceholder: 'you@company.com',
    phoneLabel: 'Phone',
    phonePlaceholder: '+359 ...',
    companyLabel: 'Company',
    companyPlaceholder: 'Company name (optional)',
    messageLabel: 'Project details',
    messagePlaceholder: 'Briefly about your project and goals…',
    submit: 'Send message',
    sending: 'Sending…',
    note: 'Your information stays confidential.',
    errName: 'Please tell us your name.',
    errEmailRequired: 'An email is required.',
    errEmailInvalid: 'Enter a valid email address.',
    errPhone: 'Please enter a phone number.',
    errPhoneInvalid: 'Enter a valid phone number.',
    errMessage: 'A few more details, please (10+ characters).',
    errSend: 'Something went wrong. Please try again or email us directly.',
    errLimit: 'You’ve reached the message limit from this browser. Please try later or contact us by phone/email.',
    successTitle: 'Message received',
    successText:
      'Thank you for reaching out to ENIORA. We’ll review your project and get back to you within one business day.',
    successAgain: 'Send another message',
  },
  footer: {
    tagline: 'Custom software, built for long-term value, reliability and growth.',
    columns: [
      {
        title: 'Services',
        links: [
          { label: 'Custom Software', href: '#services' },
          { label: 'Web Platforms', href: '#services' },
          { label: 'Online Stores', href: '#services' },
          { label: 'Integrations & Automation', href: '#services' },
          { label: 'Business Systems', href: '#services' },
          { label: 'Architecture & Growth', href: '#services' },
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
