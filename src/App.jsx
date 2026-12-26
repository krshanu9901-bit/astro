import { useEffect, useRef, useState } from 'react';
import { calculateVedicChart, formatDegrees, ZODIAC_SIGNS } from './astrology.js';

const products = [
  {
    id: 'drishti-kavach',
    name: 'Drishti Kavach',
    subtitle: '7-Day Agarbatti Shield',
    detail: 'Hand-rolled · Personal protection',
    price: 349,
    image: '/products/drishti-kavach.jpg',
    tag: 'Bestseller',
  },
  {
    id: 'drishti-nashta',
    name: 'Drishti Nashta',
    subtitle: 'Aura-cleansing Bath Salts',
    detail: 'Rock salt · Bhimseni camphor',
    price: 699,
    image: '/products/drishti-nashta.jpg',
    tag: 'Ritual essential',
  },
  {
    id: 'kavach-tilak',
    name: 'Kavach Tilak',
    subtitle: 'Protective Roll-on Oil',
    detail: 'Oud · Vetiver · Everyday calm',
    price: 540,
    image: '/products/kavach-tilak.jpg',
    tag: 'Made for you',
  },
];

const faqs = [
  {
    question: 'What do I need for my Kundli reading?',
    answer: 'Your date, time, and place of birth help us map your Vedic chart. If you are unsure of your exact birth time, you can still explore a general reading.',
  },
  {
    question: 'Are the remedies personalized?',
    answer: 'Yes. Your reading offers a starting point for understanding your chart, and our suggested rituals are selected to complement your individual needs.',
  },
  {
    question: 'Can I speak with an astrologer?',
    answer: 'You can request a private consultation with one of our practitioners. Choose a convenient time and we will help you find the right guide.',
  },
];

const plans = [
  { name: 'Daily', duration: 'Free', detail: '1 question each day' },
  { name: 'Monthly', duration: '30 days', detail: 'Personalized guidance' },
  { name: 'Quarterly', duration: '3 months', detail: 'A little more clarity' },
  { name: 'Half-yearly', duration: '6 months', detail: 'Stay close to your chart' },
  { name: 'Yearly', duration: '12 months', detail: 'Your year, in perspective' },
];

const CHAT_STORAGE_KEY = 'nakshatra-aura:reading:v1';
const DAILY_QUESTION_KEY = 'nakshatra-aura:daily-question:v1';

function getTodayKey() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

function getSavedReading() {
  try {
    const saved = localStorage.getItem(CHAT_STORAGE_KEY);
    if (!saved) return null;
    const value = JSON.parse(saved);
    if (typeof value !== 'object' || value === null ||
      typeof value.birth !== 'object' || value.birth === null ||
      typeof value.chart !== 'object' || value.chart === null ||
      !Array.isArray(value.messages)) return null;
    return value;
  } catch {
    return null;
  }
}

function getDailyQuestionUsed() {
  try {
    return localStorage.getItem(DAILY_QUESTION_KEY) === getTodayKey();
  } catch {
    return false;
  }
}

function Icon({ name, size = 20, strokeWidth = 1.6 }) {
  const paths = {
    arrow: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
    bag: <><path d="M5 8h14l1 13H4L5 8Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></>,
    menu: <><path d="M4 7h16" /><path d="M4 12h16" /><path d="M4 17h16" /></>,
    close: <><path d="m18 6-12 12" /><path d="m6 6 12 12" /></>,
    plus: <><path d="M12 5v14" /><path d="M5 12h14" /></>,
    sparkle: <><path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" /><path d="m19 16 .8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z" /></>,
    moon: <path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z" />,
    shield: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" /><path d="m9 12 2 2 4-4" /></>,
    instagram: <><rect width="18" height="18" x="3" y="3" rx="5" /><circle cx="12" cy="12" r="4" /><path d="M17.5 6.5h.01" /></>,
    chevron: <path d="m6 9 6 6 6-6" />,
    send: <><path d="m22 2-7 20-4-9-9-4Z" /><path d="M22 2 11 13" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    location: <><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
    sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" /></>,
    star: <path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z" />,
  };
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
      {paths[name]}
    </svg>
  );
}

function BirthChartReport({ chart }) {
  const placements = [
    { title: 'Sun sign', subtitle: 'Surya · purpose', placement: chart.sun, icon: 'sun' },
    { title: 'Moon sign', subtitle: 'Chandra · inner world', placement: chart.moon, icon: 'moon' },
    { title: 'Rising sign', subtitle: 'Lagna · first impression', placement: chart.ascendant, icon: 'sparkle' },
  ];

  return (
    <div className="chart-report">
      <div className="chart-report__header">
        <div>
          <p className="eyebrow"><span /> Your sidereal birth chart</p>
          <h3>A celestial snapshot, <em>just for you.</em></h3>
          <p className="chart-report__description">Planetary positions calculated from your local birth time using geocentric ephemerides, Lahiri ayanamsha and whole-sign houses.</p>
        </div>
        <span className="chart-report__verified"><Icon name="check" size={14} /> Calculated</span>
      </div>
      <div className="chart-report__highlights">
        {placements.map(({ title, subtitle, placement, icon }) => (
          <article className="chart-highlight" key={title}>
            <span className="chart-highlight__icon"><Icon name={icon} size={19} /></span>
            <span className="chart-highlight__label">{title}</span>
            <strong>{placement.sign.sanskrit}</strong>
            <span className="chart-highlight__english">{placement.sign.name} · {formatDegrees(placement.sign.degrees)}</span>
            <small>{subtitle}</small>
          </article>
        ))}
      </div>
      <div className="chart-report__nakshatra"><span className="chart-report__nakshatra-symbol">✦</span><p>Your Janma Nakshatra<strong>{chart.nakshatra.name} <span>· Pada {chart.nakshatra.pada}</span></strong></p><span className="chart-report__system">27 lunar mansions</span></div>
      <div className="chart-houses">
        <h4>Planetary placements</h4>
        <div className="chart-houses__grid">
          {chart.houses.map((house) => (
            <article className="chart-house" key={house.number}>
              <span className="chart-house__number">HOUSE {String(house.number).padStart(2, '0')}</span>
              <strong>{house.sign.name}</strong>
              <span className="chart-house__planets">{house.planets.length ? house.planets.join(' · ') : '—'}</span>
            </article>
          ))}
        </div>
        <div className="chart-planet-table">
          <div className="chart-planet-table__head"><span>Graha</span><span>Sidereal sign</span><span>Degree</span><span>Nakshatra</span></div>
          {chart.planets.map((planet) => (
            <div className="chart-planet-table__row" key={planet.name}>
              <strong>{planet.name}<small>{planet.sanskrit}{planet.retrograde ? ' · Retrograde' : ''}</small></strong>
              <span>{planet.sign.name}</span>
              <span>{formatDegrees(planet.sign.degrees)}</span>
              <span>{planet.nakshatra.name}<small>Pada {planet.nakshatra.pada}</small></span>
            </div>
          ))}
        </div>
      </div>
      <p className="chart-report__notice">For reflection and cultural interest—not a scientific prediction or a replacement for professional medical, legal, or financial advice.</p>
    </div>
  );
}

function BrandMark({ compact = false }) {
  return (
    <a className={`brand ${compact ? 'brand--compact' : ''}`} href="#home" aria-label="Nakshatra Aura — Traditions Célestes home">
      <img className="brand__logo" src="/brand-logo.png" alt="Nakshatra Aura — Traditions Célestes" />
    </a>
  );
}

function KundliChart() {
  return (
    <svg className="kundli-chart" viewBox="0 0 380 380" role="img" aria-label="Decorative Vedic birth chart">
      <rect x="22" y="22" width="336" height="336" />
      <rect x="22" y="22" width="336" height="336" transform="rotate(45 190 190)" />
      <path d="M22 22 358 358M358 22 22 358M190 22v336M22 190h336" />
      <g className="kundli-chart__labels">
        <text x="190" y="73">SU</text><text x="277" y="117">MO</text>
        <text x="307" y="199">MA</text><text x="273" y="284">RA</text>
        <text x="190" y="322">VE</text><text x="106" y="283">ME</text>
        <text x="72" y="199">JU</text><text x="106" y="117">SA</text>
        <text x="187" y="199">✦</text>
      </g>
      <g className="kundli-chart__numbers">
        <text x="188" y="112">1</text><text x="268" y="150">2</text>
        <text x="268" y="235">3</text><text x="188" y="275">4</text>
        <text x="108" y="235">5</text><text x="108" y="150">6</text>
      </g>
    </svg>
  );
}

function CosmicBlueprint() {
  const signs = ['\u2648\uFE0E', '\u2649\uFE0E', '\u264A\uFE0E', '\u264B\uFE0E', '\u264C\uFE0E', '\u264D\uFE0E', '\u264E\uFE0E', '\u264F\uFE0E', '\u2650\uFE0E', '\u2651\uFE0E', '\u2652\uFE0E', '\u2653\uFE0E'];
  const planets = [
    { glyph: '☉', x: 250, y: 180 },
    { glyph: '☽', x: 289, y: 212 },
    { glyph: '☿', x: 218, y: 227 },
    { glyph: '♀', x: 275, y: 269 },
    { glyph: '♂', x: 210, y: 284 },
    { glyph: '♃', x: 307, y: 253 },
    { glyph: '♄', x: 192, y: 258 },
    { glyph: '☊', x: 267, y: 316 },
  ];

  return (
    <svg className="cosmic-blueprint" viewBox="0 0 500 500" role="img" aria-label="Animated, detailed circular Vedic astrology chart wheel with zodiac signs, houses and planetary markers">
      <defs>
        <radialGradient id="blueprint-aura">
          <stop offset="0" stopColor="#dfb96f" stopOpacity=".16" />
          <stop offset=".65" stopColor="#dfb96f" stopOpacity=".035" />
          <stop offset="1" stopColor="#dfb96f" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="wheel-metal" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f3d89b" />
          <stop offset=".26" stopColor="#937345" />
          <stop offset=".52" stopColor="#e7ca8b" />
          <stop offset=".76" stopColor="#80633d" />
          <stop offset="1" stopColor="#e2c17e" />
        </linearGradient>
        <radialGradient id="wheel-face" cx=".35" cy=".28" r=".8">
          <stop offset="0" stopColor="#4a4030" />
          <stop offset=".48" stopColor="#24232a" />
          <stop offset="1" stopColor="#111318" />
        </radialGradient>
        <filter id="blueprint-glow" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="3.5" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <circle className="cosmic-blueprint__aura" cx="250" cy="250" r="230" fill="url(#blueprint-aura)" />
      <circle className="cosmic-blueprint__backing" cx="250" cy="260" r="229" />
      <circle className="cosmic-blueprint__face" cx="250" cy="250" r="229" />
      <g className="cosmic-blueprint__wheel" filter="url(#blueprint-glow)">
        <circle className="cosmic-blueprint__rim" cx="250" cy="250" r="229" />
        <circle className="cosmic-blueprint__rim-inner" cx="250" cy="250" r="222" />
        {Array.from({ length: 60 }, (_, tick) => {
          const angle = tick * 6;
          const inner = tick % 5 === 0 ? 224 : 227;
          return (
            <path className={tick % 5 === 0 ? 'cosmic-blueprint__tick cosmic-blueprint__tick--major' : 'cosmic-blueprint__tick'} key={tick}
              transform={`rotate(${angle} 250 250)`} d={`M250 ${inner}v${230 - inner}`} />
          );
        })}
        <circle className="cosmic-blueprint__sign-ring" cx="250" cy="250" r="170" />
        <g className="cosmic-blueprint__zodiac">
          {signs.map((sign, index) => (
            <g key={sign} transform={`rotate(${index * 30} 250 250)`}>
              <path d="M250 80v27" />
              <text transform={`rotate(${-index * 30} 250 250)`} x="250" y="101">{sign}</text>
            </g>
          ))}
        </g>
      </g>
      <g className="cosmic-blueprint__houses">
        <circle cx="250" cy="250" r="143" />
        <circle cx="250" cy="250" r="100" />
        {Array.from({ length: 12 }, (_, house) => (
          <g key={house} transform={`rotate(${house * 30 + 15} 250 250)`}>
            <path d="M250 107v43" />
            <text x="250" y="135" transform={`rotate(${-house * 30 - 15} 250 250)`}>{house + 1}</text>
          </g>
        ))}
      </g>
      <g className="cosmic-blueprint__aspects">
        <path d="M250 250 250 170M250 250 328 220M250 250 317 310M250 250 183 310M250 250 172 220" />
        <path d="M250 170 317 310M328 220 183 310M172 220 317 310" />
      </g>
      <g className="cosmic-blueprint__planet-glyphs">
        {planets.map((planet) => <text key={planet.glyph} x={planet.x} y={planet.y}>{planet.glyph}</text>)}
      </g>
      <circle className="cosmic-blueprint__sun-core" cx="250" cy="250" r="11" />
      <circle className="cosmic-blueprint__sun-core-inner" cx="250" cy="250" r="3" />
      <g className="cosmic-blueprint__stars" filter="url(#blueprint-glow)">
        <circle cx="76" cy="131" r="2.3" /><circle cx="405" cy="109" r="1.8" />
        <circle cx="405" cy="387" r="2.1" /><circle cx="95" cy="382" r="1.7" />
      </g>
      <circle className="cosmic-blueprint__traveler" cx="250" cy="27" r="4" />
    </svg>
  );
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [cart, setCart] = useState([]);
  const [reading, setReading] = useState(() => getSavedReading());
  const [birthName, setBirthName] = useState(() => getSavedReading()?.birth?.name ?? '');
  const [placeQuery, setPlaceQuery] = useState(() => getSavedReading()?.birth?.placeName ?? '');
  const [selectedPlace, setSelectedPlace] = useState(() => getSavedReading()?.birth?.place ?? null);
  const [placeSuggestions, setPlaceSuggestions] = useState([]);
  const [placeError, setPlaceError] = useState('');
  const [placeLoading, setPlaceLoading] = useState(false);
  const [rememberOnDevice, setRememberOnDevice] = useState(() => Boolean(getSavedReading()));
  const [chatMessages, setChatMessages] = useState(() => getSavedReading()?.messages ?? []);
  const [chatInput, setChatInput] = useState('');
  const [chatSending, setChatSending] = useState(false);
  const [chatError, setChatError] = useState('');
  const [chatReady, setChatReady] = useState(false);
  const [freeQuestionUsed, setFreeQuestionUsed] = useState(() => getDailyQuestionUsed());
  const [cartOpen, setCartOpen] = useState(false);
  const [consultOpen, setConsultOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState('');
  const [activeFaq, setActiveFaq] = useState(0);
  const [toast, setToast] = useState('');
  const placeTimer = useRef(null);
  const chatEndRef = useRef(null);
  const cityInputRef = useRef(null);

  useEffect(() => {
    let active = true;
    fetch('/api/status')
      .then(async (response) => {
        if (!response.ok) throw new Error('Assistant status is unavailable.');
        return response.json();
      })
      .then((status) => { if (active) setChatReady(status.aiConfigured === true); })
      .catch(() => { if (active) setChatReady(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => () => window.clearTimeout(placeTimer.current), []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [chatMessages, chatSending, reading]);

  const persistReading = (nextReading, nextMessages, shouldRemember = rememberOnDevice) => {
    if (!shouldRemember) return;
    try {
      localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify({
        birth: nextReading.birth,
        chart: nextReading.chart,
        messages: nextMessages,
      }));
    } catch {
      setChatError('This browser could not save the reading on this device. You can continue without saving.');
    }
  };

  const searchPlaces = (query) => {
    setPlaceQuery(query);
    setSelectedPlace(null);
    setPlaceSuggestions([]);
    setPlaceError('');
    window.clearTimeout(placeTimer.current);
    if (query.trim().length < 2) {
      setPlaceLoading(false);
      return;
    }
    setPlaceLoading(true);
    placeTimer.current = window.setTimeout(async () => {
      try {
        const response = await fetch(`/api/places?q=${encodeURIComponent(query.trim())}`);
        const data = await response.json();
        if (!response.ok) throw new Error(data.error ?? 'Birth-place search failed.');
        setPlaceSuggestions(data.places);
        if (data.places.length === 0) setPlaceError('No matching places yet. Try adding your state or country.');
      } catch (error) {
        setPlaceError(error.message);
      } finally {
        setPlaceLoading(false);
      }
    }, 350);
  };

  const selectPlace = async (place) => {
    setSelectedPlace(place);
    setPlaceQuery([place.name, place.admin1, place.country].filter(Boolean).join(', '));
    setPlaceSuggestions([]);
    setPlaceError('');
    if (place.timeZone) return;
    try {
      const timezoneUrl = new URL('/api/timezone', window.location.origin);
      timezoneUrl.searchParams.set('latitude', place.latitude);
      timezoneUrl.searchParams.set('longitude', place.longitude);
      const response = await fetch(timezoneUrl);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? 'The timezone could not be looked up.');
      setSelectedPlace({ ...place, timeZone: data.timeZone });
    } catch (error) {
      setPlaceError(error.message);
      setSelectedPlace(null);
    }
  };

  const announce = (message) => {
    setToast(message);
    window.setTimeout(() => setToast(''), 2600);
  };

  const handleReading = (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = formData.get('name')?.trim();
    if (!name || !selectedPlace) {
      setPlaceError('Choose a birth place from the search suggestions before creating your chart.');
      cityInputRef.current?.focus();
      return;
    }
    try {
      const birth = {
        name,
        birthDate: String(formData.get('birthDate')),
        birthTime: String(formData.get('birthTime')),
        place: selectedPlace,
        placeName: placeQuery,
      };
      const chart = calculateVedicChart({
        birthDate: birth.birthDate,
        birthTime: birth.birthTime,
        timeZone: selectedPlace.timeZone,
        latitude: selectedPlace.latitude,
        longitude: selectedPlace.longitude,
      });
      const nextReading = { birth, chart };
      setReading(nextReading);
      setBirthName(name);
      setChatMessages([]);
      setChatError('');
      setFreeQuestionUsed(getDailyQuestionUsed());
      persistReading(nextReading, []);
      window.setTimeout(() => document.getElementById('reading')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
    } catch (error) {
      setPlaceError(error.message);
    }
  };

  const sendChatMessage = async (event, question = chatInput) => {
    event?.preventDefault();
    const content = question.trim();
    if (!content || chatSending || freeQuestionUsed) return;
    if (content.length > 1000) {
      setChatError('Keep each question under 1,000 characters.');
      return;
    }
    const nextMessages = [...chatMessages, { role: 'user', content }];
    setChatMessages(nextMessages);
    setChatInput('');
    setChatError('');
    setChatSending(true);
    try {
      const conversationContext = nextMessages.slice(-6);
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: conversationContext,
          chart: {
            sun: `${reading.chart.sun.sign.name} (${reading.chart.sun.sign.sanskrit})`,
            moon: `${reading.chart.moon.sign.name} (${reading.chart.moon.sign.sanskrit})`,
            ascendant: `${reading.chart.ascendant.sign.name} (${reading.chart.ascendant.sign.sanskrit})`,
            nakshatra: `${reading.chart.nakshatra.name}, pada ${reading.chart.nakshatra.pada}`,
          },
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? 'The assistant could not answer. Please try again.');
      const answeredMessages = [...nextMessages, { role: 'assistant', content: result.reply }];
      setChatMessages(answeredMessages);
      setFreeQuestionUsed(true);
      try {
        localStorage.setItem(DAILY_QUESTION_KEY, getTodayKey());
      } catch {
        setChatError('The answer is ready, but your daily question limit could not be saved in this browser.');
      }
      persistReading(reading, answeredMessages);
    } catch (error) {
      setChatMessages(chatMessages);
      setChatInput(content);
      setChatError(error.message);
    } finally {
      setChatSending(false);
    }
  };

  const clearSavedReading = () => {
    try {
      localStorage.removeItem(CHAT_STORAGE_KEY);
      setRememberOnDevice(false);
      announce('Saved chart and conversation removed from this device.');
    } catch {
      setChatError('This browser did not allow the saved reading to be removed.');
    }
  };

  const addToCart = (product) => {
    setCart((items) => [...items, product]);
    announce(`${product.name} added to your shield`);
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="site-shell" id="home">
      <div className="announcement">
        <span className="announcement__star">✦</span>
        A little clarity for your cosmic journey
        <a href="#kundli">Begin your free reading <Icon name="arrow" size={14} /></a>
      </div>
      <header className="site-header">
        <div className="header-inner">
          <BrandMark />
          <button className="mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen}>
            <Icon name={menuOpen ? 'close' : 'menu'} size={23} />
          </button>
          <nav className={`main-nav ${menuOpen ? 'main-nav--open' : ''}`} aria-label="Main navigation">
            <a href="#kundli" onClick={closeMenu}>Kundli study</a>
            <a href="#remedies" onClick={closeMenu}>The remedies</a>
            <a href="#membership" onClick={closeMenu}>Membership</a>
            <a href="#heritage" onClick={closeMenu}>Our heritage</a>
            <button className="nav-cta" onClick={() => { setConsultOpen(true); closeMenu(); }}>Book a consultation <Icon name="arrow" size={15} /></button>
          </nav>
          <button className="cart-button" onClick={() => setCartOpen(true)} aria-label={`Open shopping bag, ${cart.length} items`}>
            <Icon name="bag" size={21} />
            {cart.length > 0 && <span className="cart-count">{cart.length}</span>}
          </button>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="hero__grain" />
          <div className="hero__constellation hero__constellation--left">✧</div>
          <div className="hero__constellation hero__constellation--right">✦</div>
          <div className="hero__inner">
            <div className="hero-copy">
              <p className="eyebrow"><span /> Ancient wisdom, for the life you live now</p>
              <h1>Find your light<br />in the <em>stars.</em></h1>
              <p className="hero-copy__intro">Your birth chart holds a thousand quiet truths. Discover your cosmic blueprint and find a little more meaning in the everyday.</p>
              <form className="birth-form" id="kundli" onSubmit={handleReading}>
                <div className="birth-form__heading">
                  <Icon name="sparkle" size={18} />
                  <span>Create your Vedic birth chart</span>
                </div>
                <div className="birth-form__grid">
                  <label>
                    <span className="sr-only">Your full name</span>
                    <input type="text" name="name" placeholder="Your full name" autoComplete="name" required />
                  </label>
                  <label>
                    <span className="sr-only">Date of birth</span>
                    <input type="date" name="birthDate" aria-label="Date of birth" required />
                  </label>
                  <label>
                    <span className="sr-only">Time of birth</span>
                    <input type="time" name="birthTime" aria-label="Time of birth" required />
                  </label>
                  <label>
                    <span className="sr-only">Place of birth</span>
                    <input ref={cityInputRef} type="text" name="birthPlace" placeholder="Search birth city" autoComplete="off" value={placeQuery} onChange={(event) => searchPlaces(event.target.value)} aria-label="Birth city" aria-autocomplete="list" aria-expanded={placeSuggestions.length > 0} aria-controls="birth-place-options" required />
                  </label>
                </div>
                {placeLoading && <p className="place-feedback" role="status">Finding matching birth places…</p>}
                {placeError && <p className="place-feedback place-feedback--error" role="alert">{placeError}</p>}
                {placeSuggestions.length > 0 && (
                  <ul className="place-suggestions" id="birth-place-options" role="listbox" aria-label="Matching birth places">
                    {placeSuggestions.map((place) => (
                      <li key={`${place.id}-${place.latitude}-${place.longitude}`} role="option" aria-selected={selectedPlace?.id === place.id}>
                        <button type="button" onClick={() => selectPlace(place)}><Icon name="location" size={16} /><span>{place.name}<small>{[place.admin1, place.country].filter(Boolean).join(', ')}</small></span><Icon name="arrow" size={15} /></button>
                      </li>
                    ))}
                  </ul>
                )}
                {selectedPlace && <p className="place-selected"><Icon name="check" size={13} /> {selectedPlace.timeZone}</p>}
                <label className="birth-form__privacy"><input type="checkbox" checked={rememberOnDevice} onChange={(event) => { setRememberOnDevice(event.target.checked); if (reading) persistReading(reading, chatMessages, event.target.checked); }} /><span>Remember my chart and conversation on this device</span></label>
                <button className="button button--gold birth-form__submit" type="submit">Calculate my birth chart <Icon name="arrow" size={17} /></button>
                <p className="birth-form__note"><Icon name="shield" size={13} /> Your birth details are kept private and secure.</p>
              </form>
            </div>
            <div className="hero-art">
              <div className="hero-art__halo" />
              <div className="hero-art__chart"><CosmicBlueprint /></div>
              <div className="hero-art__moon">☾</div>
              <div className="hero-art__caption">
                <span className="hero-art__caption-icon"><Icon name="sparkle" size={21} /></span>
                <div><small>A MAP OF YOUR MOMENT</small><span>Written in the heavens.<br />Made uniquely yours.</span></div>
              </div>
              <div className="hero-art__seal">THE<br />COSMIC<br />BLUEPRINT</div>
            </div>
          </div>
          <a className="scroll-cue" href="#traditions"><span />Scroll to explore</a>
        </section>

        {reading && (
          <section className="reading-workspace" id="reading">
            <div className="reading-workspace__heading">
              <div><p className="eyebrow"><span /> Your personal astrology studio</p><h2>A little clarity for <em>{birthName || reading.birth.name}.</em></h2><p>{reading.birth.placeName} · Born {reading.birth.birthDate} at {reading.birth.birthTime}</p></div>
              <button className="button button--outline reading-workspace__new" onClick={() => { setReading(null); setChatMessages([]); }}>New chart</button>
            </div>
            <BirthChartReport chart={reading.chart} />
            <div className="chat-panel">
              <div className="chat-panel__header">
                <div className="chat-panel__avatar"><Icon name="sparkle" size={20} /></div>
                <div><h3>Your astrology companion</h3><p><span className={chatReady ? 'chat-panel__status-dot chat-panel__status-dot--online' : 'chat-panel__status-dot'} /> {chatReady ? 'Here to explore your chart with you' : 'AI connection needs server setup'}</p></div>
                <span className="chat-panel__daily">{freeQuestionUsed ? 'Today’s free question used' : '1 free question today'}</span>
              </div>
              <div className="chat-panel__disclaimer">Reflective Vedic astrology guidance—not guaranteed predictions or a substitute for professional advice.</div>
              <div className="chat-messages" role="log" aria-label="Your conversation" aria-live="polite">
                {chatMessages.length === 0 && <div className="chat-welcome"><span className="chat-welcome__icon"><Icon name="sparkle" size={23} /></span><h4>Ask the stars something that matters to you.</h4><p>Your chart is ready. Choose a question to begin your consultation.</p><div className="chat-starters">{['What themes stand out in my chart?', 'How can I work with my strengths?', 'What does my Moon nakshatra mean?'].map((prompt) => <button key={prompt} disabled={!chatReady || freeQuestionUsed} onClick={(event) => sendChatMessage(event, prompt)}>{prompt}<Icon name="arrow" size={14} /></button>)}</div></div>}
                {chatMessages.map((message, index) => <article className={`chat-message chat-message--${message.role}`} key={`${index}-${message.role}`}><span className="chat-message__label">{message.role === 'user' ? 'YOU' : 'NAKSHATRA AURA'}</span><p>{message.content}</p></article>)}
                {chatSending && <article className="chat-message chat-message--assistant"><span className="chat-message__label">NAKSHATRA AURA</span><p className="chat-typing"><i /><i /><i /><span>Reading your chart…</span></p></article>}
                <div ref={chatEndRef} />
              </div>
              {chatError && <p className="chat-error" role="alert">{chatError}</p>}
              {!chatReady && <div className="chat-setup-note"><Icon name="shield" size={15} /><span>To enable real AI replies, add <code>OPENAI_API_KEY</code> to the private server environment. Your chart is calculated locally; the AI reply needs a configured provider.</span></div>}
              {!freeQuestionUsed && <form className="chat-composer" onSubmit={(event) => sendChatMessage(event)}><label htmlFor="chat-question" className="sr-only">Ask a question about your chart</label><textarea id="chat-question" rows="2" maxLength="1000" placeholder={chatReady ? 'Ask a thoughtful question about your chart…' : 'Add the server AI key to begin chatting…'} value={chatInput} onChange={(event) => setChatInput(event.target.value)} disabled={!chatReady || chatSending} /><button className="chat-composer__send" type="submit" disabled={!chatReady || chatSending || !chatInput.trim()} aria-label="Send your question"><Icon name="send" size={18} /></button><span className="chat-composer__hint">Your first question today is free · {chatInput.length}/1,000</span></form>}
              {freeQuestionUsed && <div className="chat-limit"><p>Your free question for today has been used. Your limit resets tomorrow.</p><button className="button button--outline" onClick={() => { setSelectedPlan('Monthly'); setConsultOpen(true); }}>Explore paid plans <Icon name="arrow" size={14} /></button></div>}
              {rememberOnDevice && <button className="chat-clear" onClick={clearSavedReading}>Remove saved chart and chat from this device</button>}
              {!rememberOnDevice && <p className="chat-local-note">This chart and conversation stay in this tab unless you choose “Remember on this device”.</p>}
            </div>
          </section>
        )}

        <section className="traditions section-pad" id="traditions">
          <div className="section-heading">
            <p className="eyebrow"><span /> The wisdom within</p>
            <h2>A little more <em>in tune.</em></h2>
            <p>Ancient celestial traditions, gently translated for a more grounded, intentional life.</p>
          </div>
          <div className="traditions-grid">
            <article className="tradition-card">
              <span className="tradition-card__number">01</span>
              <div className="tradition-card__icon tradition-card__icon--chart"><KundliChart /></div>
              <h3>Your birth chart</h3>
              <p>A thoughtful reading of your planetary placements, rashi, and nakshatra.</p>
              <a href="#kundli" className="text-link">Explore your chart <Icon name="arrow" size={15} /></a>
            </article>
            <article className="tradition-card">
              <span className="tradition-card__number">02</span>
              <div className="tradition-card__symbol">☼</div>
              <h3>Daily guidance</h3>
              <p>Small moments of clarity to help you move through each day with intention.</p>
              <a href="#reading" className="text-link">Find your rhythm <Icon name="arrow" size={15} /></a>
            </article>
            <article className="tradition-card">
              <span className="tradition-card__number">03</span>
              <div className="tradition-card__symbol tradition-card__symbol--moon">☾</div>
              <h3>Personal rituals</h3>
              <p>Meaningful practices and considered remedies, chosen with your chart in mind.</p>
              <a href="#remedies" className="text-link">Discover the rituals <Icon name="arrow" size={15} /></a>
            </article>
          </div>
        </section>

        <section className="membership section-pad" id="membership">
          <div className="section-heading">
            <p className="eyebrow"><span /> Guidance, at your own pace</p>
            <h2>Make room for <em>the stars.</em></h2>
            <p>Start with a daily question, or choose a little more space for the conversations that matter.</p>
          </div>
          <div className="plan-grid">
            {plans.map((plan, index) => (
              <article className={`plan-card ${index === 0 ? 'plan-card--free' : ''}`} key={plan.name}>
                <span className="plan-card__index">0{index + 1}</span>
                <h3>{plan.name}</h3>
                <p className="plan-card__duration">{plan.duration}</p>
                <p className="plan-card__detail">{plan.detail}</p>
                <button onClick={() => { setSelectedPlan(plan.name); setConsultOpen(true); }}>
                  {index === 0 ? 'Start for free' : 'Explore plan'} <Icon name="arrow" size={14} />
                </button>
              </article>
            ))}
          </div>
          <p className="membership__note"><Icon name="sparkle" size={14} /> Paid plan pricing and question limits can be tailored to your needs.</p>
          <div className="referral-card">
            <div className="referral-card__symbol"><Icon name="sparkle" size={25} /></div>
            <div className="referral-card__copy">
              <p className="eyebrow">Good things travel</p>
              <h3>Share a little light. <em>Receive a little back.</em></h3>
              <p>Invite someone into the circle: they receive 10% off their first eligible purchase, and you earn 10% on their first purchase and 5% on eligible purchases after.</p>
            </div>
            <div className="referral-card__reward"><strong>10%</strong><span>first purchase</span><strong>5%</strong><span>future purchases</span></div>
          </div>
        </section>

        <section className="aura-section" id="heritage">
          <div className="aura-section__image" role="img" aria-label="A quiet, candlelit ritual with incense" />
          <div className="aura-section__content">
            <p className="eyebrow"><span /> A gentler kind of guidance</p>
            <h2>Not prediction.<br /><em>Perspective.</em></h2>
            <p>We believe astrology is a mirror, not a map. A moment to pause, reconnect with yourself, and meet what comes next with a little more clarity.</p>
            <div className="aura-section__signature"><span className="signature-line" /> A practice rooted in tradition</div>
            <a className="button button--outline" href="#remedies">Discover our approach <Icon name="arrow" size={16} /></a>
          </div>
        </section>

        <section className="remedies section-pad" id="remedies">
          <div className="shop-heading">
            <div className="section-heading section-heading--left">
              <p className="eyebrow"><span /> Made for your moments</p>
              <h2>Rituals for your <em>everyday.</em></h2>
              <p>Thoughtful remedies to bring a little more intention to the spaces you inhabit.</p>
            </div>
            <a className="text-link shop-heading__link" href="#remedies">Explore all remedies <Icon name="arrow" size={15} /></a>
          </div>
          <div className="product-grid">
            {products.map((product) => (
              <article className="product-card" key={product.id}>
                <div className="product-card__image-wrap">
                  <img src={product.image} alt={`${product.name} ritual product`} loading="lazy" />
                  <span className="product-card__tag">{product.tag}</span>
                  <button className="product-card__add" onClick={() => addToCart(product)} aria-label={`Add ${product.name} to your shield`}><Icon name="plus" size={19} /></button>
                </div>
                <div className="product-card__details">
                  <div className="product-card__title-row"><h3>{product.name}</h3><span>₹{product.price}</span></div>
                  <p className="product-card__subtitle">{product.subtitle}</p>
                  <p className="product-card__detail">{product.detail}</p>
                  <button className="product-card__button" onClick={() => addToCart(product)}>Add to your shield <Icon name="arrow" size={15} /></button>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="consult-banner">
          <div className="consult-banner__stars">✧　✦　✧</div>
          <p className="eyebrow">A conversation written in the stars</p>
          <h2>Some answers are best<br />found <em>together.</em></h2>
          <p>Set aside a little time for a one-to-one conversation with a trusted Vedic astrologer.</p>
          <button className="button button--gold" onClick={() => setConsultOpen(true)}>Book a private consultation <Icon name="arrow" size={16} /></button>
          <div className="consult-banner__footnote"><span /> Thoughtful guidance, at your own pace</div>
        </section>

        <section className="faq-section section-pad">
          <div className="section-heading section-heading--left">
            <p className="eyebrow"><span /> A few things to know</p>
            <h2>Curious about <em>the stars?</em></h2>
          </div>
          <div className="faq-list">
            {faqs.map((faq, index) => (
              <article className={`faq-item ${activeFaq === index ? 'faq-item--active' : ''}`} key={faq.question}>
                <button className="faq-item__question" onClick={() => setActiveFaq(activeFaq === index ? -1 : index)} aria-expanded={activeFaq === index}>
                  <span>{faq.question}</span><Icon name="chevron" size={18} />
                </button>
                {activeFaq === index && <p className="faq-item__answer">{faq.answer}</p>}
              </article>
            ))}
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="footer-main">
          <div className="footer-brand">
            <BrandMark />
            <p>A quieter way to explore the wisdom of the stars, and the wisdom within.</p>
            <a className="social-link" href="https://instagram.com" aria-label="Instagram"><Icon name="instagram" size={19} /></a>
          </div>
          <div className="footer-links">
            <div><h4>Explore</h4><a href="#kundli">Kundli study</a><a href="#remedies">Celestial shop</a><a href="#membership">Membership</a><a href="#heritage">Our heritage</a></div>
            <div><h4>Our world</h4><a href="#traditions">The traditions</a><a href="#remedies">Personal remedies</a><button onClick={() => setConsultOpen(true)}>Consultations</button></div>
            <div><h4>A little note</h4><p>Astrology is for reflection and personal insight. It is not a substitute for professional advice.</p></div>
          </div>
        </div>
        <div className="footer-bottom"><span>© {new Date().getFullYear()} Nakshatra Aura</span><span>Made with intention <span className="footer-bottom__star">✦</span></span><a href="#home">Back to the beginning ↑</a></div>
      </footer>

      {cartOpen && (
        <div className="overlay" onMouseDown={(event) => event.target === event.currentTarget && setCartOpen(false)}>
          <aside className="drawer" aria-label="Your shopping bag">
            <div className="drawer__header"><div><p className="eyebrow">Your ritual essentials</p><h2>Your shield <span>({cart.length})</span></h2></div><button className="icon-button" onClick={() => setCartOpen(false)} aria-label="Close shopping bag"><Icon name="close" /></button></div>
            {cart.length === 0 ? <div className="drawer__empty"><Icon name="bag" size={36} /><p>Your shield is waiting for its first ritual.</p><button className="button button--gold" onClick={() => { setCartOpen(false); document.getElementById('remedies')?.scrollIntoView({ behavior: 'smooth' }); }}>Explore remedies</button></div> : (
              <>
                <div className="drawer__items">{cart.map((item, index) => <div className="drawer-item" key={`${item.id}-${index}`}><img src={item.image} alt="" /><div><h3>{item.name}</h3><p>{item.subtitle}</p><span>₹{item.price}</span></div><button className="drawer-item__remove" onClick={() => setCart((items) => items.filter((_, itemIndex) => itemIndex !== index))} aria-label={`Remove ${item.name}`}>Remove</button></div>)}</div>
                <div className="drawer__checkout"><div><span>Subtotal</span><strong>₹{cart.reduce((sum, item) => sum + item.price, 0)}</strong></div><p>Shipping and any applicable taxes are calculated at checkout.</p><button className="button button--gold" onClick={() => { setCartOpen(false); announce('Checkout is a preview and is not connected to a payment provider.'); }}>Continue to checkout <Icon name="arrow" size={16} /></button></div>
              </>
            )}
          </aside>
        </div>
      )}

      {consultOpen && (
        <div className="overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) { setConsultOpen(false); setSelectedPlan(''); } }}>
          <div className="consult-modal" role="dialog" aria-modal="true" aria-labelledby="consult-title">
            <button className="icon-button consult-modal__close" onClick={() => { setConsultOpen(false); setSelectedPlan(''); }} aria-label="Close dialog"><Icon name="close" /></button>
            <div className="consult-modal__symbol"><Icon name="sparkle" size={25} /></div>
            <p className="eyebrow">A moment just for you</p>
            <h2 id="consult-title">{selectedPlan ? `Explore the ${selectedPlan.toLowerCase()} plan.` : <>Let’s find your <em>guiding star.</em></>}</h2>
            <p>This request form is a website preview and does not send personal details. Connect a booking or email service to receive consultation requests.</p>
            <form onSubmit={(event) => { event.preventDefault(); setConsultOpen(false); setSelectedPlan(''); announce('Preview request submitted. Connect a booking service to receive requests.'); }}>
              <label><span>Your name</span><input name="consultName" type="text" placeholder="How should we address you?" required /></label>
              <label><span>Email address</span><input name="consultEmail" type="email" placeholder="you@example.com" required /></label>
              <button className="button button--gold" type="submit">Request a consultation <Icon name="arrow" size={16} /></button>
            </form>
            <small>By submitting, you agree to be contacted about your consultation.</small>
          </div>
        </div>
      )}

      {toast && <div className="toast" role="status"><Icon name="sparkle" size={17} />{toast}</div>}
      <a className="floating-top" href="#home" aria-label="Back to top">✦</a>
    </div>
  );
}

export default App;
