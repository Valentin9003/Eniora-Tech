export type Lang = 'bg' | 'en'

export interface Dict {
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
    emailLabel: string
    phoneLabel: string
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
    trademark: string
    columns: { title: string; links: { label: string; href: string }[] }[]
    rights: string
    backToTop: string
  }
}

const bg: Dict = {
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
    eyebrow: 'Работа с ENIORA',
    titleStart: 'Преди',
    titleHighlight: 'старта.',
    subtitle: 'Обхват, техническо сътрудничество и отговорност за продукта.',
    items: [
      {
        q: 'Можете ли да поемете съществуващ продукт?',
        a: 'Да. Анализираме архитектурата, кода, данните и начина на внедряване. Можем да развием отделен модул, да отстраним проблеми с производителността, да добавим интеграции или да планираме поетапна модернизация. Започваме от зависимостите и риска за текущата работа.',
      },
      {
        q: 'Работите ли с вътрешни технически екипи?',
        a: 'Да. Можем да поемем архитектура, продуктова функционалност, интеграционен слой или конкретна техническа задача. Уточняваме отговорностите, договорите между системите, правилата за преглед на кода и начина на доставка заедно с вашия екип.',
      },
      {
        q: 'Как избирате архитектурата и технологиите?',
        a: 'Според бизнес правилата, натоварването, интеграциите и хората, които ще поддържат продукта. Използваме .NET и Node.js за сървърната логика, React, Vue, Angular и JavaScript за интерфейсите, SQL Server и PostgreSQL за данните. Избираме модулна архитектура, отделни услуги и обработка на събития според нуждите на системата.',
      },
      {
        q: 'Как определяте бюджета и сроковете?',
        a: 'След техническо уточняване на обхвата, интеграциите и критериите за приемане. При сложни системи първият етап може да е анализ или прототип на рисковата част. Така оценката стъпва върху проверени зависимости и конкретни етапи на реализация.',
      },
      {
        q: 'Какво получаваме при предаване на проекта?',
        a: 'Изходния код, техническата документация и необходимите достъпи според договорения обхват. Уточняваме правата, средите, процеса за внедряване и отговорностите за поддръжка, така че продуктът да може да се развива и след първата версия.',
      },
      {
        q: 'Поемате ли сайтове и по-малки проекти?',
        a: 'Да. Едностранични сайтове, онлайн магазини, самостоятелни приложения и конкретни интеграции също са част от работата ни. Поемаме дизайна, удобството за потребителя, мобилното представяне, техническата оптимизация за търсачки и внедряването. Архитектурата и обхватът са съобразени с размера на проекта.',
      },
      {
        q: 'Какво следва след внедряването?',
        a: 'Можем да поемем наблюдение, диагностика, актуализации и следващи версии. Нивото на поддръжка, реакцията при инциденти и отговорностите се договарят според критичността на системата и работата на вашия екип.',
      },
    ],
  },
  contact: {
    eyebrow: 'Технически разговор',
    titleStart: 'Да обсъдим',
    titleHighlight: 'проекта ви.',
    subtitle: 'Нов продукт, развитие на платформа или конкретна интеграция. Опишете задачата, текущата среда и ограниченията. Ако започвате от идея, посочете целта.',
    details: [
      { id: 'phone', label: 'За разговор', value: '0894 434 762', href: 'tel:+359894434762' },
    ],
    nameLabel: 'Вашето име',
    emailLabel: 'Имейл за отговор',
    phoneLabel: 'Телефон за връзка',
    messageLabel: 'Проект и изисквания',
    messagePlaceholder: 'Цел на проекта, текущ софтуер, нужни интеграции, натоварване и срок.',
    submit: 'Изпратете запитването',
    sending: 'Изпращане…',
    note: 'Всички полета са задължителни.',
    errName: 'Въведете името си.',
    errEmailRequired: 'Въведете имейл за отговор.',
    errEmailInvalid: 'Проверете изписването на имейла.',
    errPhone: 'Въведете телефон за връзка.',
    errPhoneInvalid: 'Въведете валиден телефонен номер.',
    errMessage: 'Опишете проекта с поне 10 символа.',
    errSend: 'Изпращането не завърши. Опитайте отново.',
    errLimit: 'Можете да изпратите до две запитвания за 24 часа от този браузър.',
    successTitle: 'Запитването е изпратено.',
    successText: 'Благодарим за детайлите. Ще разгледаме запитването и ще се свържем с вас.',
    successAgain: 'Ново запитване',
  },
  footer: {
    tagline: 'Софтуерна архитектура, продуктова разработка и системни интеграции.',
    trademark: 'ENIORA® е регистрирана в EUIPO търговска марка за услуги по разработка на софтуер с действие в целия ЕС.',
    columns: [
      {
        title: 'Разработка и архитектура',
        links: [
          { label: 'Експертиза', href: '#services' },
          { label: 'Опит и разработки', href: '#work' },
          { label: 'Архитектура и качество', href: '#technologies' },
        ],
      },
      {
        title: 'Работа с нас',
        links: [
          { label: 'Подход към реализацията', href: '#process' },
          { label: 'Преди старта', href: '#faq' },
          { label: 'Изпратете запитване', href: '#contact' },
        ],
      },
    ],
    rights: 'Всички права запазени.',
    backToTop: 'Към началото',
  },
}

const en: Dict = {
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
    eyebrow: 'Working with ENIORA',
    titleStart: 'Before',
    titleHighlight: 'we start.',
    subtitle: 'Scope, technical collaboration and product ownership.',
    items: [
      {
        q: 'Can you take over an existing product?',
        a: 'Yes. We review its architecture, code, data and deployment process. We can develop a module, address performance problems, add integrations or plan gradual modernisation. Dependencies and risks to current operations guide the approach.',
      },
      {
        q: 'Do you work with internal engineering teams?',
        a: 'Yes. We can take responsibility for architecture, product features, an integration layer or a specific engineering task. Together with your team, we agree on ownership, system contracts, code review standards and delivery practices.',
      },
      {
        q: 'How do you choose the architecture and stack?',
        a: 'We consider business rules, workloads, integrations and the team maintaining the product. We use .NET and Node.js for server logic, React, Vue, Angular and JavaScript for interfaces, and SQL Server and PostgreSQL for data. Modular architecture, separate services and event processing are selected around the system’s needs.',
      },
      {
        q: 'How do you estimate cost and delivery time?',
        a: 'We first establish the technical scope, integrations and acceptance criteria. For complex systems, discovery or a prototype of a high-risk component may come first. Estimates then reflect verified dependencies and defined delivery stages.',
      },
      {
        q: 'What do we receive at handover?',
        a: 'Source code, technical documentation and the access required by the agreed scope. We define rights, environments, deployment procedures and support responsibilities so the product can continue to evolve beyond its first release.',
      },
      {
        q: 'Do you also build websites and smaller projects?',
        a: 'Yes. Single-page websites, online stores, standalone applications and individual integrations are part of our work. We handle design, usability, mobile layouts, technical search optimisation and deployment. Architecture and scope are appropriate to the size of the project.',
      },
      {
        q: 'What happens after deployment?',
        a: 'We can handle monitoring, diagnostics, updates and subsequent releases. Support levels, incident response and responsibilities are agreed around the criticality of the system and your team’s operations.',
      },
    ],
  },
  contact: {
    eyebrow: 'Technical conversation',
    titleStart: 'Let’s discuss',
    titleHighlight: 'your project.',
    subtitle: 'A new product, an evolving platform or a specific integration. Describe the task, current environment and constraints. If you are starting with an idea, share the goal.',
    details: [
      { id: 'phone', label: 'Speak with us', value: '+359 894 434 762', href: 'tel:+359894434762' },
    ],
    nameLabel: 'Your name',
    emailLabel: 'Reply email',
    phoneLabel: 'Phone number',
    messageLabel: 'Project and requirements',
    messagePlaceholder: 'Project goals, existing software, required integrations, expected load and timeline.',
    submit: 'Send inquiry',
    sending: 'Sending…',
    note: 'All fields are required.',
    errName: 'Enter your name.',
    errEmailRequired: 'Enter an email where we can reach you.',
    errEmailInvalid: 'Check the spelling of your email address.',
    errPhone: 'Enter a phone number.',
    errPhoneInvalid: 'Enter a valid phone number.',
    errMessage: 'Describe your project in at least 10 characters.',
    errSend: 'Your inquiry could not be sent. Please try again.',
    errLimit: 'You can send up to two inquiries per 24 hours from this browser.',
    successTitle: 'Your inquiry has been sent.',
    successText: 'Thank you for the details. We’ll review your inquiry and get in touch.',
    successAgain: 'Send another inquiry',
  },
  footer: {
    tagline: 'Software architecture, product engineering and systems integration.',
    trademark: 'ENIORA® is registered with EUIPO as a trade mark for software development services, with protection throughout the EU.',
    columns: [
      {
        title: 'Development and architecture',
        links: [
          { label: 'Expertise', href: '#services' },
          { label: 'Engineering experience', href: '#work' },
          { label: 'Architecture and quality', href: '#technologies' },
        ],
      },
      {
        title: 'Working together',
        links: [
          { label: 'Delivery approach', href: '#process' },
          { label: 'Before we start', href: '#faq' },
          { label: 'Send an inquiry', href: '#contact' },
        ],
      },
    ],
    rights: 'All rights reserved.',
    backToTop: 'Back to top',
  },
}

export const translations: Record<Lang, Dict> = { bg, en }
