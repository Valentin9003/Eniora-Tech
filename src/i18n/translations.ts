export type Lang = 'bg' | 'en'

export interface Dict {
  analytics: {
    title: string
    description: string
    details: string
    accept: string
    decline: string
    preferences: string
    close: string
    enabled: string
    disabled: string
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
  analytics: {
    title: 'Статистика за посещенията',
    description: 'С ваше съгласие Google Analytics използва аналитични бисквитки, за да измерваме посещенията и действията в сайта. Можете да промените избора си по всяко време от „Настройки за бисквитки“.',
    details: 'Как Google използва данните',
    accept: 'Разрешавам статистиката',
    decline: 'Отказвам',
    preferences: 'Настройки за бисквитки',
    close: 'Затвори настройките',
    enabled: 'Статистиката е разрешена. Можете да оттеглите съгласието си с „Отказвам“.',
    disabled: 'Статистиката е изключена.',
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
    eyebrow: 'Работа с ENIORA',
    titleStart: 'Преди',
    titleHighlight: 'старта.',
    subtitle: 'Обхват, предаване и поддръжка.',
    items: [
      {
        q: 'Как определяте бюджета и срока?',
        a: 'След уточняване на обхвата, интеграциите и критичните изисквания. Получавате конкретни етапи и критерии за приемане.',
      },
      {
        q: 'Какво получаваме при предаване?',
        a: 'Изходния код, техническата документация и договорените достъпи, с описани процедури за внедряване и поддръжка.',
      },
      {
        q: 'Поемате ли последваща поддръжка?',
        a: 'Да, по договорен обхват: наблюдение, диагностика, актуализации и следващи версии според нуждите и критичността на системата.',
      },
    ],
  },
  contact: {
    eyebrow: 'Технически разговор',
    titleStart: 'Да обсъдим',
    titleHighlight: 'проекта ви.',
    subtitle: 'Опишете целта, текущата система и нужните интеграции. Ще уточним обхвата и следващите стъпки.',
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
          { label: 'Нашият опит', href: '#work' },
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
  analytics: {
    title: 'Visitor statistics',
    description: 'With your consent, Google Analytics uses analytics cookies to measure visits and activity on this site. You can change your choice at any time using “Cookie settings”.',
    details: 'How Google uses data',
    accept: 'Allow analytics',
    decline: 'Decline',
    preferences: 'Cookie settings',
    close: 'Close settings',
    enabled: 'Analytics is enabled. Choose “Decline” to withdraw your consent.',
    disabled: 'Analytics is disabled.',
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
    eyebrow: 'Working with ENIORA',
    titleStart: 'Before',
    titleHighlight: 'we start.',
    subtitle: 'Scope, handover and support.',
    items: [
      {
        q: 'How do you estimate cost and delivery time?',
        a: 'After defining scope, integrations and critical requirements. We agree on delivery stages and acceptance criteria.',
      },
      {
        q: 'What do we receive at handover?',
        a: 'Source code, technical documentation and agreed access, with documented deployment and maintenance procedures.',
      },
      {
        q: 'Do you provide ongoing support?',
        a: 'Yes. We agree on monitoring, diagnostics, updates and future releases around your needs and the system’s criticality.',
      },
    ],
  },
  contact: {
    eyebrow: 'Technical conversation',
    titleStart: 'Let’s discuss',
    titleHighlight: 'your project.',
    subtitle: 'Tell us your goal, current system and required integrations. We’ll define the scope and next steps.',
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
          { label: 'Our experience', href: '#work' },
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
