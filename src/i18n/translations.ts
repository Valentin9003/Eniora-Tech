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
    subtitle: 'Обхват, цена и работа след старта.',
    items: [
      {
        q: 'Работите ли и по малки проекти?',
        a: 'Да. От едностраничен сайт за един човек до онлайн магазин или корпоративна система. Определяме обхвата според целта и бюджета.',
      },
      {
        q: 'Можете ли да свържете сегашните ни системи?',
        a: 'Преглеждаме софтуера, устройствата и наличните начини за обмен на данни. След това предлагаме подход за интеграция и уточняваме ограниченията.',
      },
      {
        q: 'Как получавам цена и срок?',
        a: 'Опишете целта, основните функции, наличните системи и желания срок. Уточняваме обхвата и предлагаме бюджет и план по етапи.',
      },
      {
        q: 'Получавам ли кода и достъпите?',
        a: 'Получавате изходния код и нужните достъпи. Правата и начинът на предаване се описват в договора.',
      },
      {
        q: 'Предлагате ли поддръжка?',
        a: 'Да. Можем да поемем публикуване, наблюдение, обновления и развитие. Обхватът и условията за поддръжка се уговарят според проекта.',
      },
    ],
  },
  contact: {
    eyebrow: 'Контакт',
    titleStart: 'Разкажете',
    titleHighlight: 'за проекта.',
    subtitle: 'Достатъчни са целта, системите, които ползвате, и желаният срок. Ще уточним останалото заедно.',
    details: [
      { id: 'phone', label: 'За разговор', value: '0894 434 762', href: 'tel:+359894434762' },
    ],
    nameLabel: 'Вашето име',
    emailLabel: 'Имейл за отговор',
    phoneLabel: 'Телефон за връзка',
    messageLabel: 'За вашия проект',
    messagePlaceholder: 'Какво искате да постигнете? Имате ли сайт, система или срок?',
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
    tagline: 'От едностраничен сайт до корпоративна система.',
    columns: [
      {
        title: 'Разработка',
        links: [
          { label: 'Услуги', href: '#services' },
          { label: 'Опит', href: '#work' },
          { label: 'Разработка', href: '#technologies' },
        ],
      },
      {
        title: 'Работа с нас',
        links: [
          { label: 'Как работим', href: '#process' },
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
    subtitle: 'Scope, estimates and support after launch.',
    items: [
      {
        q: 'Do you take on small projects too?',
        a: 'Yes. From a single page for one person to an online store or enterprise system. We define the scope around your goal and budget.',
      },
      {
        q: 'Can you connect our existing systems?',
        a: 'We review your software, devices and available ways to exchange data. Then we propose an integration approach and identify its constraints.',
      },
      {
        q: 'How do I get a cost and time estimate?',
        a: 'Tell us your goal, key features, existing systems and target date. We agree on the scope and propose a budget and delivery stages.',
      },
      {
        q: 'Do I receive the code and access?',
        a: 'You receive the source code and required access. Rights and handover terms are set out in the agreement.',
      },
      {
        q: 'Do you offer ongoing support?',
        a: 'Yes. We can handle deployment, monitoring, updates and further development. Support scope and terms are agreed for your project.',
      },
    ],
  },
  contact: {
    eyebrow: 'Contact',
    titleStart: 'Tell us about',
    titleHighlight: 'your project.',
    subtitle: 'Start with your goal, existing systems and target date. We’ll work out the details together.',
    details: [
      { id: 'phone', label: 'Call the studio', value: '+359 894 434 762', href: 'tel:+359894434762' },
    ],
    nameLabel: 'Your name',
    emailLabel: 'Reply email',
    phoneLabel: 'Phone number',
    messageLabel: 'About your project',
    messagePlaceholder: 'What do you want to achieve? Do you have a website, existing system or deadline?',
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
    tagline: 'From a single-page website to an enterprise system.',
    columns: [
      {
        title: 'Engineering',
        links: [
          { label: 'Services', href: '#services' },
          { label: 'Experience', href: '#work' },
          { label: 'Engineering', href: '#technologies' },
        ],
      },
      {
        title: 'Working together',
        links: [
          { label: 'How we work', href: '#process' },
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
