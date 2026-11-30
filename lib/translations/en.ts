export const en = {
  brand: "Geja Kale Hiwot",
  brandSub: "CHURCH",
  ui: {
    home: "Home",
    menu: "Menu",
    openMenu: "Open menu",
    account: "Account menu",
    login: "Log in",
    logout: "Logout",
    loggingOut: "Logging out...",
    there: "there",
    signedOut: "You've signed out",
    logoutFailed: "Failed to log out",
    learnMore: "Learn more",
    readMore: "Read more",
    order: "Order",
    orderSoon: "Ordering isn't connected yet.",
    comingSoon: "This isn't connected yet.",
    currency: "ETB",
    prevSlide: "Previous slide",
    nextSlide: "Next slide",
    goToSlide: (n: number) => `Go to slide ${n}`,
    prevEvents: "Previous events",
    nextEvents: "Next events",
    whatsOn: "What's on",
    switchLang: "Switch language",
    langButton: "አማ",
    backToNews: "Back to news",
    backHome: "Back to home",
    footer: (y: number) =>
      `© ${y} Geja Kale Hiwot Church. All rights reserved.`,
  },
  nav: ["Events", "News", "Programs", "Shop", "Donate"],
  slides: [
    {
      title: "Welcome to Geja Kale Hiwot",
      subtitle: "A community growing together in faith.",
      primary: "Get connected",
      secondary: "Learn more",
    },
    {
      title: "Join us at our next event",
      subtitle: "Worship, conferences, and community gatherings.",
      primary: "See events",
      secondary: "Latest news",
    },
    {
      title: "Listen to Our Music",
      subtitle:
        "Experience uplifting worship and praise through the music of Geja Kale Hiwot.",
      primary: "Listen on YouTube",
      secondary: "Listen on Spotify",
    },
  ],
  thisWeek: {
    label: "Sundays · 9:00 & 11:30 AM · Sao Thome & Principe St, Addis Ababa",
    directions: "Get directions",
  },
  programsSection: {
    title: "Something for every day of the week",
    subtitle:
      "From Sunday worship to midweek prayer, here's what's running and when.",
  },
  programs: [
    {
      title: "Sunday Worship Service",
      time: "Sun · 9:00 & 11:30 AM",
      location: "Main Sanctuary",
      description:
        "Preaching, worship & communion for the whole church.",
    },
    {
      title: "Youth Service",
      time: "Fri · 6:00 PM",
      location: "Main Hall",
      description: "Worship & teaching for ages 13–19.",
    },
    {
      title: "Children's Program",
      time: "Sun · During service",
      location: "Children's Wing",
      description: "Age-grouped Bible lessons, under 11.",
    },
    {
      title: "Prayer Service",
      time: "Daily · 6:00 AM",
      location: "Prayer Hall",
      description: "Morning intercession, open to everyone.",
    },
  ],
  sermonSection: {
    tag: "Latest message",
    title: "When the Waiting Is the Answer",
    meta: "Pastor Samuel Tesfaye · Isaiah 43:1–5 · Nov 23, 2026",
    viewAll: "View all sermons",
  },
  sermonTypeLabels: {
    SERMON: "Sermon",
    DEVOTIONAL: "Devotional",
    DISCUSSION: "Discussion",
  },
  sermonTopicLabels: {
    FAITH: "Faith",
    PRAYER: "Prayer",
    FAMILY: "Family",
    GRACE: "Grace",
    OTHER: "Other",
  },
  sermonsPage: {
    title: "Sermons & Resources",
    subtitle:
      "Every message, searchable by preacher, topic, or scripture.",
    noSermons: "No sermons published yet.",
    noSermonsSubtitle: "Please check back soon.",
    searchLabel: "Search",
    searchPlaceholder: "Title, preacher, scripture…",
    typeLabel: "Type",
    allTypes: "All types",
    topicLabel: "Topic",
    allTopics: "All topics",
    clearAll: "Clear all",
    resultsCount: (n: number) => `${n} result${n === 1 ? "" : "s"}`,
    noResults: "No sermons match these filters.",
    backToSermons: "Back to sermons",
    watchOnYoutube: "Watch on YouTube",
  },
  eventsSection: {
    title: "Upcoming events",
    subtitle:
      "Join us for worship, fellowship, and special gatherings throughout the year.",
    noEvents: "No upcoming events scheduled right now.",
    noEventsSubtitle:
      "Please check back soon or stay tuned with our weekly church announcements.",
  },
  newsSection: {
    title: "Latest articles",
    seeAll: "See all",
    noNews: "No news announcements right now.",
    noNewsSubtitle:
      "Please check back soon for updates, stories, and notices from our church.",
  },
  shopSection: {
    title: "From our shop",
    subtitle:
      "Books, apparel, and gifts. Every purchase supports our ministry.",
  },
  products: [
    { name: "Amharic Study Bible", category: "Books" },
    { name: "Worship Songbook", category: "Books" },
    { name: "Geja Kale Hiwot T-Shirt", category: "Apparel" },
    { name: "Church Mug", category: "Gifts" },
  ],
  buildingSection: {
    tag: "Building Project",
    verse: "1 Samuel 7:12 — \"Thus far the Lord has helped us.\"",
    title: "A sanctuary for the next generation.",
    text: "We've raised 3% of our building project goal. Every contribution goes directly toward construction.",
    cta: "Support the project",
    raised: "120,000 ETB raised",
    goal: "Goal: 4,000,000 ETB",
    percent: 3,
  },
  givePage: {
    tag: "Give",
    title: "Give toward what God is building here.",
    subtitle:
      "Tithes and offerings sustain the church's ministry; the building fund grows our home for the next generation.",
    onceTag: "One-time",
    onceTitle: "Give once",
    onceDesc: "A single tithe or offering, by bank transfer or mobile money.",
    onceCta: "Give once",
    monthlyTag: "Monthly",
    monthlyTitle: "Give monthly",
    monthlyDesc:
      "A recurring gift that steadies the church's year-round ministry.",
    monthlyCta: "Set up monthly giving",
    buildingTag: "Building fund",
    buildingTitle: "Give to the building project",
    buildingDesc:
      "Designated toward construction — tracked separately from general giving.",
    buildingCta: "Support the build",
    otherWaysTitle: "Ways to give",
    bankLabel: "Bank transfer",
    mobileLabel: "Mobile money",
    inPersonLabel: "In person",
    inPersonValue: "Offering box, Sundays",
    copy: "Copy number",
    copied: "Copied to clipboard",
    copyFailed: "Couldn't copy — please copy it manually",
    faqTitle: "Common questions",
    faqQ1: "Can I designate a gift to a specific need?",
    faqA1:
      "Yes — mention \"Building fund\" when you give, or note it on the bank transfer.",
    faqQ2: "How do I change or cancel a monthly gift?",
    faqA2:
      "Contact the church office any time to set up, change, or cancel a recurring gift.",
    faqQ3: "Is there a receipt for my gift?",
    faqA3:
      "Yes — let the church office know after giving and a receipt will be issued.",
  },
  newsletter: {
    title: "Monthly church letter",
    subtitle: "One email a month — sermons, events, and prayer updates.",
    placeholder: "you@email.com",
    button: "Subscribe",
    comingSoon: "Newsletter sign-up isn't connected yet.",
  },
  footer: {
    tagline:
      "A church in Addis Ababa gathering around scripture, prayer, and one another — in English and አማርኛ.",
    exploreLabel: "Explore",
    connectLabel: "Connect",
    visitLabel: "Visit",
    give: "Give",
    planVisit: "Plan a visit",
    volunteer: "Volunteer",
    prayerRequest: "Prayer request",
    address: "Sao Thome & Principe St, Addis Ababa",
    hours: "Sundays — 9:00 & 11:30",
    email: "info@gejakalehiwot.org",
    phone: "011 213 3844",
  },
};

export type Dict = typeof en;

