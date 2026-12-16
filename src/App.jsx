import { useState } from 'react';

const products = [
  {
    id: 'drishti-kavach',
    name: 'Drishti Kavach',
    subtitle: '7-Day Agarbatti Shield',
    detail: 'Hand-rolled · Personal protection',
    price: 349,
    image: '/products/drishti-kavach.svg',
    tag: 'Bestseller',
  },
  {
    id: 'drishti-nashta',
    name: 'Drishti Nashta',
    subtitle: 'Aura-cleansing Bath Salts',
    detail: 'Rock salt · Bhimseni camphor',
    price: 699,
    image: '/products/drishti-nashta.svg',
    tag: 'Ritual essential',
  },
  {
    id: 'kavach-tilak',
    name: 'Kavach Tilak',
    subtitle: 'Protective Roll-on Oil',
    detail: 'Oud · Vetiver · Everyday calm',
    price: 540,
    image: '/products/kavach-tilak.svg',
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
  };
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
      {paths[name]}
    </svg>
  );
}

function BrandMark({ compact = false }) {
  return (
    <a className={`brand ${compact ? 'brand--compact' : ''}`} href="#home" aria-label="Nakshatra Aura home">
      <svg className="brand__symbol" viewBox="0 0 64 64" aria-hidden="true">
        <path d="M12 37a22 22 0 1 1 37-18A18 18 0 0 0 22 46" />
        <ellipse cx="32" cy="31" rx="26" ry="9" transform="rotate(-25 32 31)" />
        <circle cx="32" cy="31" r="15" />
        <path d="m32 18 3.7 8.6 9.3-2.7-6.2 7.5 5.7 7.4-9.2-2.5L32 46l-3.3-8-9 3 6-7.5-6-7.7 9 2.8Z" />
        <circle cx="32" cy="32" r="3" />
      </svg>
      <span className="brand__wordmark">
        <span>NAKSHATRA AURA</span>
        {!compact && <small>TRADITIONS CÉLESTES</small>}
      </span>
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

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [cart, setCart] = useState([]);
  const [reading, setReading] = useState(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [consultOpen, setConsultOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState('');
  const [activeFaq, setActiveFaq] = useState(0);
  const [toast, setToast] = useState('');

  const announce = (message) => {
    setToast(message);
    window.setTimeout(() => setToast(''), 2600);
  };

  const handleReading = (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = formData.get('name')?.trim();
    if (!name) return;
    setReading(name);
    window.setTimeout(() => document.getElementById('reading')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 80);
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
                  <span>Begin with your birth details</span>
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
                    <input type="text" name="birthPlace" placeholder="City of birth" autoComplete="address-level2" required />
                  </label>
                </div>
                <button className="button button--gold birth-form__submit" type="submit">Reveal my Kundli <Icon name="arrow" size={17} /></button>
                <p className="birth-form__note"><Icon name="shield" size={13} /> Your birth details are kept private and secure.</p>
              </form>
            </div>
            <div className="hero-art">
              <div className="hero-art__halo" />
              <div className="hero-art__orbit hero-art__orbit--one" />
              <div className="hero-art__orbit hero-art__orbit--two" />
              <div className="hero-art__chart"><KundliChart /></div>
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
          <section className="reading-result" id="reading" aria-live="polite">
            <div className="reading-result__icon"><Icon name="sparkle" size={24} /></div>
            <div>
              <p className="eyebrow">Your first glimpse</p>
              <h2>The stars are beginning to speak, {reading}.</h2>
              <p>Your birth details are ready for a deeper reading. Explore the shape of your cosmic blueprint with a personal consultation.</p>
            </div>
            <button className="button button--outline" onClick={() => setConsultOpen(true)}>Explore my reading <Icon name="arrow" size={16} /></button>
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
