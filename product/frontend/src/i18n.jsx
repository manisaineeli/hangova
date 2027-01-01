import { createContext, useContext, useMemo, useState } from 'react'

/**
 * Lightweight UI localization supporting English, Telugu and Hindi (Section 12).
 * Persisted locally in browser storage.
 */
const DICT = {
  en: {
    code: 'en',
    label: 'English',
    tagline: "Don't just travel. Belong somewhere.",
    supportLine: 'Discover hidden places. Meet your kind of people. Experience the world together.',
    heroHeadline: 'The world is bigger when explored together.',
    ctaExplore: 'Start Exploring',
    ctaPlan: 'Plan Your Trip',
    navHome: 'Home',
    navExplore: 'Explore',
    navCommunities: 'Communities',
    navTrips: 'Trips',
    navProfile: 'Profile',
    navStudio: 'Trip Studio',
    navFinance: 'Travel Finance',
    navJournal: 'Journal',
    navQuests: 'Quests',
  },
  te: {
    code: 'te',
    label: 'తెలుగు',
    tagline: 'కేవలం ప్రయాణించకండి. ఒక చోట భాగమవండి.',
    supportLine: 'దాగిన ప్రదేశాలను కనుగొనండి. మీలాంటి వ్యక్తులను కలవండి. ప్రపంచాన్ని కలిసి అనుభవించండి.',
    heroHeadline: 'కలిసి అన్వేషిస్తే ప్రపంచం మరింత పెద్దది.',
    ctaExplore: 'అన్వేషణ ప్రారంభించండి',
    ctaPlan: 'ట్రిప్ ప్లాన్ చేయండి',
    navHome: 'హోమ్',
    navExplore: 'అన్వేషణ',
    navCommunities: 'సముదాయాలు',
    navTrips: 'ట్రిప్స్',
    navProfile: 'ప్రొఫైల్',
    navStudio: 'ట్రిప్ స్టూడియో',
    navFinance: 'ట్రావెల్ ఫైనాన్స్',
    navJournal: 'జర్నల్',
    navQuests: 'క్వెస్ట్స్',
  },
  hi: {
    code: 'hi',
    label: 'हिन्दी',
    tagline: 'सिर्फ यात्रा मत कीजिए। किसी जगह से जुड़िए।',
    supportLine: 'छिपी जगहें खोजिए। अपने जैसे लोगों से मिलिए। दुनिया को साथ मिलकर अनुभव कीजिए।',
    heroHeadline: 'साथ मिलकर घूमने से दुनिया और बड़ी लगती है।',
    ctaExplore: 'खोजना शुरू करें',
    ctaPlan: 'ट्रिप प्लान करें',
    navHome: 'होम',
    navExplore: 'खोजें',
    navCommunities: 'कम्युनिटी',
    navTrips: 'ट्रिप्स',
    navProfile: 'प्रोफ़ाइल',
    navStudio: 'ट्रिप स्टूडियो',
    navFinance: 'ट्रैवल फ़ाइनेंस',
    navJournal: 'जर्नल',
    navQuests: 'क्वेस्ट्स',
  },
}

const KEY = 'hangova.lang'
const I18nContext = createContext(null)

export function I18nProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    try {
      const saved = localStorage.getItem(KEY)
      return saved && DICT[saved] ? saved : 'en'
    } catch {
      return 'en'
    }
  })

  function setLang(next) {
    if (!DICT[next]) return
    setLangState(next)
    try {
      localStorage.setItem(KEY, next)
    } catch {}
  }

  const value = useMemo(
    () => ({
      lang,
      setLang,
      t: DICT[lang] || DICT.en,
      languages: Object.values(DICT).map((d) => ({ code: d.code, label: d.label })),
    }),
    [lang],
  )

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n() {
  const ctx = useContext(I18nContext)
  if (!ctx) return { lang: 'en', setLang: () => {}, t: DICT.en, languages: [] }
  return ctx
}
