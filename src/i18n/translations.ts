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
    eyebrow: 'Преди проекта',
    titleStart: 'Практични',
    titleHighlight: 'въпроси.',
    subtitle: 'За бюджета, сроковете и работата след старта.',
    items: [
      {
        q: 'Какво ви трябва за първа оценка?',
        a: 'Опишете за кого е проектът, какво трябва да може потребителят и как го прави днес. Ако имате съществуващ сайт, пример или краен срок, добавете ги към запитването.',
      },
      {
        q: 'Поемате ли малки сайтове?',
        a: 'Да. Една добре подредена страница може да е достатъчна за портфолио, представяне на услуга или кампания.',
      },
      {
        q: 'Как определяте цената и срока?',
        a: 'Първо уточняваме страниците, функциите и връзките с други системи. На тази основа даваме оценка за бюджета и график за изпълнение.',
      },
      {
        q: 'Чии са кодът и данните?',
        a: 'Ваши са. След предаването можете да поддържате и развивате проекта с екип по ваш избор.',
      },
      {
        q: 'Какво се случва след публикуването?',
        a: 'Можем да продължим с техническа поддръжка, обновления и нови функции. Уточняваме заедно каква помощ ще ви е нужна.',
      },
    ],
  },
  contact: {
    eyebrow: 'Контакт',
    titleStart: 'Какво искате',
    titleHighlight: 'да изградим?',
    subtitle: 'Разкажете ни за хората, които ще ползват софтуера, и за задачата, която искате да им улесните.',
    details: [
      { id: 'phone', label: 'За разговор', value: '0894 434 762', href: 'tel:+359894434762' },
    ],
    nameLabel: 'Вашето име',
    emailLabel: 'Имейл за отговор',
    phoneLabel: 'Телефон за връзка',
    messageLabel: 'За вашия проект',
    messagePlaceholder: 'Какво искате да могат да правят вашите клиенти или екип?',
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
    tagline: 'Уебсайтове, онлайн магазини и софтуер по поръчка.',
    columns: [
      {
        title: 'Студиото',
        links: [
          { label: 'Услуги', href: '#services' },
          { label: 'Технологии', href: '#technologies' },
          { label: 'Процес на работа', href: '#process' },
        ],
      },
      {
        title: 'За вашия проект',
        links: [
          { label: 'Демонстрация', href: '#work' },
          { label: 'Чести въпроси', href: '#faq' },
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
    eyebrow: 'Before we start',
    titleStart: 'Project',
    titleHighlight: 'questions.',
    subtitle: 'A few details about estimates, timing and support after launch.',
    items: [
      {
        q: 'What do you need for an initial estimate?',
        a: 'Tell us who will use the software, what they need to do and how they do it today. Include a link to your existing site, a reference or a target date if you have one.',
      },
      {
        q: 'Do you take on small websites?',
        a: 'Yes. A single page can be the right fit for a portfolio, a service or a campaign.',
      },
      {
        q: 'How do you estimate cost and time?',
        a: 'We agree on the pages, features and integrations first. That scope gives us the basis for a budget estimate and a delivery schedule.',
      },
      {
        q: 'Who owns the code and data?',
        a: 'You do. After handover, you can maintain and develop the project with the team of your choice.',
      },
      {
        q: 'What happens after launch?',
        a: 'We can help with maintenance, updates and new features. Together we decide what ongoing support your project needs.',
      },
    ],
  },
  contact: {
    eyebrow: 'Contact',
    titleStart: 'What would you',
    titleHighlight: 'like to build?',
    subtitle: 'Tell us who will use the software and what you want to make easier for them.',
    details: [
      { id: 'phone', label: 'Call the studio', value: '+359 894 434 762', href: 'tel:+359894434762' },
    ],
    nameLabel: 'Your name',
    emailLabel: 'Reply email',
    phoneLabel: 'Phone number',
    messageLabel: 'About your project',
    messagePlaceholder: 'What should your customers or team be able to do?',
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
    tagline: 'Websites, online stores and custom software.',
    columns: [
      {
        title: 'The studio',
        links: [
          { label: 'Services', href: '#services' },
          { label: 'Technologies', href: '#technologies' },
          { label: 'Our process', href: '#process' },
        ],
      },
      {
        title: 'Your project',
        links: [
          { label: 'Interactive demo', href: '#work' },
          { label: 'Common questions', href: '#faq' },
          { label: 'Send an inquiry', href: '#contact' },
        ],
      },
    ],
    rights: 'All rights reserved.',
    backToTop: 'Back to top',
  },
}

export const translations: Record<Lang, Dict> = { bg, en }
