import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowDown,
  Bicycle,
  Buildings,
  Check,
  Gauge,
  Globe,
  Minus,
  Mountains,
  Plus,
  RoadHorizon,
  ShoppingCart,
  Trash,
  Wrench,
  X,
} from '@phosphor-icons/react'
import { detectLang, useDict, type Lang } from './i18n.ts'

/* ---------------------------------- data ---------------------------------- */

type ModelId = 'road' | 'mountain' | 'city'

interface Model {
  id: ModelId
  price: number
  accent: string
  accentSoft: string
}

const MODELS: Model[] = [
  { id: 'road', price: 1899, accent: '#facc15', accentSoft: '#fef08a' },
  { id: 'mountain', price: 2499, accent: '#fb923c', accentSoft: '#fed7aa' },
  { id: 'city', price: 1299, accent: '#38bdf8', accentSoft: '#bae6fd' },
]

const FRAME_COLORS = [
  { id: 'volt', hex: '#facc15', delta: 0 },
  { id: 'carbon', hex: '#1f2937', delta: 0 },
  { id: 'crimson', hex: '#dc2626', delta: 90 },
  { id: 'ocean', hex: '#2563eb', delta: 90 },
] as const

type FrameColorId = (typeof FRAME_COLORS)[number]['id']

const GEAR_OPTIONS = [
  { id: 'oneByEleven', delta: 0 },
  { id: 'twoByTen', delta: 140 },
  { id: 'single', delta: -150 },
] as const

type GearId = (typeof GEAR_OPTIONS)[number]['id']

const WHEEL_OPTIONS = [
  { id: 'sevenHundred', delta: 0 },
  { id: 'sixFifty', delta: 60 },
] as const

type WheelId = (typeof WHEEL_OPTIONS)[number]['id']

const BASE_PRICE = 1499

interface CartItem {
  key: string
  name: string
  detail: string
  price: number
  qty: number
}

interface BuildConfig {
  color: FrameColorId
  gears: GearId
  wheels: WheelId
}

const CART_KEY = 'pedal-bikes-cart'
const CONFIG_KEY = 'pedal-bikes-config'

function loadCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as CartItem[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function loadConfig(): BuildConfig {
  try {
    const raw = localStorage.getItem(CONFIG_KEY)
    if (!raw) return { color: 'volt', gears: 'oneByEleven', wheels: 'sevenHundred' }
    const parsed = JSON.parse(raw) as Partial<BuildConfig>
    return {
      color: FRAME_COLORS.some((c) => c.id === parsed.color) ? (parsed.color as FrameColorId) : 'volt',
      gears: GEAR_OPTIONS.some((g) => g.id === parsed.gears) ? (parsed.gears as GearId) : 'oneByEleven',
      wheels: WHEEL_OPTIONS.some((w) => w.id === parsed.wheels) ? (parsed.wheels as WheelId) : 'sevenHundred',
    }
  } catch {
    return { color: 'volt', gears: 'oneByEleven', wheels: 'sevenHundred' }
  }
}

function money(n: number): string {
  return '$' + n.toLocaleString('en-US')
}

/* -------------------------------- bike svg -------------------------------- */

function Wheel({ cx, cy, deg }: { cx: number; cy: number; deg: number }) {
  const spokes = Array.from({ length: 8 }, (_, i) => i * 45)
  return (
    <g transform={`rotate(${deg} ${cx} ${cy})`}>
      <circle cx={cx} cy={cy} r={88} fill="none" stroke="#111827" strokeWidth={15} />
      <circle cx={cx} cy={cy} r={76} fill="none" stroke="#4b5563" strokeWidth={4} />
      {spokes.map((a) => {
        const rad = (a * Math.PI) / 180
        return (
          <line
            key={a}
            x1={cx}
            y1={cy}
            x2={cx + 74 * Math.cos(rad)}
            y2={cy + 74 * Math.sin(rad)}
            stroke="#9ca3af"
            strokeWidth={2.5}
          />
        )
      })}
      <circle cx={cx} cy={cy} r={9} fill="#facc15" stroke="#111827" strokeWidth={3} />
    </g>
  )
}

function BikeSvg({
  color,
  wheelDeg,
  crankDeg,
  className,
}: {
  color: string
  wheelDeg: number
  crankDeg: number
  className?: string
}) {
  const bb = { x: 305, y: 270 }
  return (
    <svg viewBox="0 0 640 380" className={className} role="img" aria-label="Bicycle">
      {/* ground shadow */}
      <ellipse cx={320} cy={368} rx={260} ry={7} fill="#000000" opacity={0.35} />
      <Wheel cx={150} cy={270} deg={wheelDeg} />
      <Wheel cx={490} cy={270} deg={wheelDeg} />
      {/* chain */}
      <line x1={305} y1={244} x2={150} y2={260} stroke="#6b7280" strokeWidth={2.5} />
      <line x1={305} y1={296} x2={150} y2={280} stroke="#6b7280" strokeWidth={2.5} />
      {/* frame */}
      <g fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round">
        <line x1={150} y1={270} x2={305} y2={270} />
        <line x1={150} y1={270} x2={245} y2={140} />
        <line x1={305} y1={270} x2={245} y2={140} />
        <line x1={245} y1={140} x2={445} y2={150} />
        <line x1={305} y1={270} x2={445} y2={150} />
      </g>
      {/* fork + head tube */}
      <line x1={445} y1={150} x2={490} y2={270} stroke="#d1d5db" strokeWidth={6} strokeLinecap="round" />
      <line x1={440} y1={132} x2={456} y2={172} stroke={color} strokeWidth={9} strokeLinecap="round" />
      {/* stem + handlebar */}
      <line x1={445} y1={148} x2={428} y2={102} stroke="#d1d5db" strokeWidth={6} strokeLinecap="round" />
      <line x1={410} y1={98} x2={452} y2={98} stroke="#e5e7eb" strokeWidth={6} strokeLinecap="round" />
      <line x1={410} y1={98} x2={404} y2={112} stroke="#e5e7eb" strokeWidth={6} strokeLinecap="round" />
      {/* seat post + saddle */}
      <line x1={245} y1={140} x2={236} y2={110} stroke="#d1d5db" strokeWidth={6} strokeLinecap="round" />
      <line x1={212} y1={106} x2={264} y2={106} stroke="#e5e7eb" strokeWidth={7} strokeLinecap="round" />
      {/* crank + chainring + pedals */}
      <circle cx={bb.x} cy={bb.y} r={27} fill="none" stroke={color} strokeWidth={5} />
      <g transform={`rotate(${crankDeg} ${bb.x} ${bb.y})`}>
        <line x1={bb.x} y1={bb.y} x2={bb.x} y2={bb.y - 40} stroke="#e5e7eb" strokeWidth={7} strokeLinecap="round" />
        <line x1={bb.x} y1={bb.y} x2={bb.x} y2={bb.y + 40} stroke="#e5e7eb" strokeWidth={7} strokeLinecap="round" />
        <rect x={bb.x - 14} y={bb.y - 50} width={28} height={10} rx={4} fill="#facc15" />
        <rect x={bb.x - 14} y={bb.y + 40} width={28} height={10} rx={4} fill="#facc15" />
      </g>
      <circle cx={bb.x} cy={bb.y} r={7} fill="#111827" stroke="#e5e7eb" strokeWidth={2} />
    </svg>
  )
}

/* ---------------------------------- app ----------------------------------- */

export default function App() {
  const [lang, setLang] = useState<Lang>(() => detectLang())
  const { t } = useDict(lang)
  const [selectedModel, setSelectedModel] = useState<ModelId>('road')
  const [config, setConfig] = useState<BuildConfig>(() => loadConfig())
  const [cart, setCart] = useState<CartItem[]>(() => loadCart())
  const [cartOpen, setCartOpen] = useState(false)
  const [orderPlaced, setOrderPlaced] = useState(false)
  const [justAdded, setJustAdded] = useState<string | null>(null)
  const [progress, setProgress] = useState(0)
  const [reducedMotion, setReducedMotion] = useState(false)
  const rideRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    try {
      localStorage.setItem('pedal-bikes-lang', lang)
    } catch {
      // storage unavailable
    }
  }, [lang])

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart))
    } catch {
      // storage unavailable
    }
  }, [cart])

  useEffect(() => {
    try {
      localStorage.setItem(CONFIG_KEY, JSON.stringify(config))
    } catch {
      // storage unavailable
    }
  }, [config])

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReducedMotion(mq.matches)
    if (mq.matches) {
      setProgress(0.45)
      return
    }
    let raf = 0
    const update = () => {
      const el = rideRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const total = rect.height - window.innerHeight
      const p = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 0
      setProgress(p)
    }
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  const activeModel = MODELS.find((m) => m.id === selectedModel) ?? MODELS[0]
  const wheelDeg = progress * 1440
  const crankDeg = progress * 720
  const speed = Math.round(progress * 42)
  const distance = (progress * 2.4).toFixed(2)
  const phase = progress < 0.33 ? t('ride.phaseWarmup') : progress < 0.75 ? t('ride.phaseCruise') : t('ride.phaseSprint')

  const colorDelta = FRAME_COLORS.find((c) => c.id === config.color)?.delta ?? 0
  const gearDelta = GEAR_OPTIONS.find((g) => g.id === config.gears)?.delta ?? 0
  const wheelDelta = WHEEL_OPTIONS.find((w) => w.id === config.wheels)?.delta ?? 0
  const buildPrice = BASE_PRICE + colorDelta + gearDelta + wheelDelta
  const buildHex = FRAME_COLORS.find((c) => c.id === config.color)?.hex ?? '#facc15'

  const cartCount = useMemo(() => cart.reduce((n, i) => n + i.qty, 0), [cart])
  const subtotal = useMemo(() => cart.reduce((n, i) => n + i.qty * i.price, 0), [cart])

  const flashAdded = (key: string) => {
    setJustAdded(key)
    window.setTimeout(() => setJustAdded((cur) => (cur === key ? null : cur)), 1800)
  }

  const addToCart = (item: Omit<CartItem, 'qty'>) => {
    setCart((prev) => {
      const found = prev.find((i) => i.key === item.key)
      if (found) return prev.map((i) => (i.key === item.key ? { ...i, qty: i.qty + 1 } : i))
      return [...prev, { ...item, qty: 1 }]
    })
    flashAdded(item.key)
  }

  const addModel = (m: Model) => {
    addToCart({
      key: `model-${m.id}`,
      name: t(`models.${m.id}.name`),
      detail: t(`models.${m.id}.tagline`),
      price: m.price,
    })
  }

  const addBuild = () => {
    const detail = `${t(`build.colors.${config.color}`)} · ${t(`build.gearOptions.${config.gears}`)} · ${t(
      `build.wheelOptions.${config.wheels}`,
    )}`
    addToCart({ key: `custom-${config.color}-${config.gears}-${config.wheels}`, name: t('build.customName'), detail, price: buildPrice })
  }

  const setQty = (key: string, qty: number) => {
    setCart((prev) =>
      qty <= 0 ? prev.filter((i) => i.key !== key) : prev.map((i) => (i.key === key ? { ...i, qty } : i)),
    )
  }

  const checkout = () => {
    setOrderPlaced(true)
    setCart([])
  }

  const modelIcon = (id: ModelId) =>
    id === 'road' ? <RoadHorizon size={26} weight="duotone" /> : id === 'mountain' ? <Mountains size={26} weight="duotone" /> : <Buildings size={26} weight="duotone" />

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100">
      {/* ------------------------------- header ------------------------------- */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-neutral-950/85 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <a href="#top" className="flex items-center gap-2 text-xl font-extrabold tracking-tight">
            <span className="grid size-9 place-items-center rounded-full bg-yellow-400 text-neutral-950">
              <Bicycle size={22} weight="bold" />
            </span>
            {t('header.brand')}
            <span className="hidden text-xs font-semibold text-yellow-400 sm:inline">· {t('footer.tagline')}</span>
          </a>
          <nav className="hidden items-center gap-6 text-sm font-semibold text-neutral-300 md:flex">
            <a href="#ride" className="transition hover:text-yellow-400">{t('header.navRide')}</a>
            <a href="#models" className="transition hover:text-yellow-400">{t('header.navModels')}</a>
            <a href="#build" className="transition hover:text-yellow-400">{t('header.navBuild')}</a>
          </nav>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
              className="flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 text-sm font-semibold transition hover:border-yellow-400 hover:text-yellow-400"
              aria-label="Switch language"
            >
              <Globe size={16} />
              {t('header.langName')}
            </button>
            <button
              onClick={() => {
                setCartOpen(true)
                setOrderPlaced(false)
              }}
              className="relative flex items-center gap-1.5 rounded-full bg-yellow-400 px-4 py-1.5 text-sm font-bold text-neutral-950 transition hover:bg-yellow-300"
            >
              <ShoppingCart size={17} weight="bold" />
              <span className="hidden sm:inline">{t('header.cart')}</span>
              {cartCount > 0 && (
                <span className="absolute -top-2 -end-2 grid size-5 place-items-center rounded-full bg-red-500 text-[11px] font-extrabold text-white">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* -------------------------------- hero -------------------------------- */}
      <section id="top" className="mx-auto max-w-6xl px-4 pb-16 pt-16 sm:pt-24">
        <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-yellow-400/40 bg-yellow-400/10 px-3 py-1 text-xs font-bold uppercase tracking-widest text-yellow-300">
          <Bicycle size={15} weight="bold" />
          {t('hero.eyebrow')}
        </p>
        <h1 className="max-w-3xl text-5xl font-extrabold leading-[1.05] tracking-tight sm:text-7xl">
          {t('hero.title')}
        </h1>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-neutral-400">{t('hero.subtitle')}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a
            href="#ride"
            className="flex items-center gap-2 rounded-full bg-yellow-400 px-6 py-3 font-bold text-neutral-950 transition hover:bg-yellow-300"
          >
            {t('hero.ctaRide')}
            <ArrowDown size={18} weight="bold" />
          </a>
          <a
            href="#build"
            className="flex items-center gap-2 rounded-full border border-white/20 px-6 py-3 font-bold transition hover:border-yellow-400 hover:text-yellow-400"
          >
            <Wrench size={18} />
            {t('hero.ctaBuild')}
          </a>
        </div>
        <div className="mt-12 grid max-w-2xl grid-cols-3 gap-4">
          {[
            { v: t('hero.stat1Value'), l: t('hero.stat1Label') },
            { v: t('hero.stat2Value'), l: t('hero.stat2Label') },
            { v: t('hero.stat3Value'), l: t('hero.stat3Label') },
          ].map((s) => (
            <div key={s.l} className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="text-2xl font-extrabold text-yellow-400 sm:text-3xl">{s.v}</p>
              <p className="mt-1 text-xs font-semibold text-neutral-400 sm:text-sm">{s.l}</p>
            </div>
          ))}
        </div>
      </section>

      {/* --------------------------- scroll-driven ride ------------------------ */}
      <section id="ride" ref={rideRef} className="relative" style={{ height: '320vh' }}>
        <div className="sticky top-0 flex h-screen flex-col items-center justify-center overflow-hidden px-4">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(250,204,21,0.12),transparent_60%)]" />
          <p className="text-xs font-bold uppercase tracking-widest text-yellow-400">{t('ride.eyebrow')}</p>
          <h2 className="mt-2 text-center text-4xl font-extrabold tracking-tight sm:text-5xl">{t('ride.title')}</h2>
          <p className="mt-3 max-w-xl text-center text-neutral-400">{t('ride.subtitle')}</p>

          <div className="relative mt-6 w-full max-w-3xl">
            <BikeSvg color={activeModel.accent} wheelDeg={wheelDeg} crankDeg={crankDeg} className="w-full" />
            {/* moving road dashes */}
            <div
              className="mt-1 h-1.5 w-full rounded-full"
              style={{
                backgroundImage: 'repeating-linear-gradient(90deg, #facc15 0 48px, transparent 48px 96px)',
                backgroundPositionX: `${-progress * 2400}px`,
              }}
            />
          </div>

          <div className="mt-8 grid w-full max-w-3xl grid-cols-3 gap-3 text-center">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="flex items-center justify-center gap-1.5 text-xs font-bold uppercase tracking-wider text-neutral-400">
                <Gauge size={15} className="text-yellow-400" />
                {t('ride.speedLabel')}
              </p>
              <p className="mt-1 text-3xl font-extrabold tabular-nums text-yellow-400">
                {speed}
                <span className="ms-1 text-sm font-semibold text-neutral-400">{t('ride.speedUnit')}</span>
              </p>
              <p className="mt-1 text-xs font-semibold text-neutral-400">{phase}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-neutral-400">{t('ride.distanceLabel')}</p>
              <p className="mt-1 text-3xl font-extrabold tabular-nums text-yellow-400">
                {distance}
                <span className="ms-1 text-sm font-semibold text-neutral-400">{t('ride.distanceUnit')}</span>
              </p>
              <p className="mt-1 text-xs font-semibold text-neutral-400">{t('ride.hint')}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-neutral-400">{t('ride.progressLabel')}</p>
              <p className="mt-1 text-3xl font-extrabold tabular-nums text-yellow-400">{Math.round(progress * 100)}%</p>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
                <div className="h-full rounded-full bg-yellow-400 transition-none" style={{ width: `${progress * 100}%` }} />
              </div>
            </div>
          </div>
          {reducedMotion && <p className="mt-4 text-xs text-neutral-500">{t('ride.reducedNote')}</p>}
        </div>
      </section>

      {/* ------------------------------- models -------------------------------- */}
      <section id="models" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20">
        <p className="text-xs font-bold uppercase tracking-widest text-yellow-400">{t('models.eyebrow')}</p>
        <h2 className="mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl">{t('models.title')}</h2>
        <p className="mt-3 max-w-2xl text-neutral-400">{t('models.subtitle')}</p>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {MODELS.map((m) => {
            const selected = m.id === selectedModel
            return (
              <article
                key={m.id}
                className={`flex flex-col rounded-3xl border bg-white/5 p-6 transition ${
                  selected ? 'border-yellow-400 ring-2 ring-yellow-400/40' : 'border-white/10 hover:border-white/25'
                }`}
              >
                <button onClick={() => setSelectedModel(m.id)} className="text-start" aria-pressed={selected}>
                  <span
                    className="mb-4 grid size-12 place-items-center rounded-2xl text-neutral-950"
                    style={{ backgroundColor: m.accent }}
                  >
                    {modelIcon(m.id)}
                  </span>
                  <span className="block text-xs font-bold uppercase tracking-widest" style={{ color: m.accent }}>
                    {t(`models.${m.id}.tagline`)}
                  </span>
                  <h3 className="mt-1 text-2xl font-extrabold">{t(`models.${m.id}.name`)}</h3>
                  <p className="mt-2 min-h-14 text-sm leading-relaxed text-neutral-400">{t(`models.${m.id}.desc`)}</p>
                </button>
                <BikeSvg color={m.accent} wheelDeg={0} crankDeg={35} className="my-4 w-full" />
                <dl className="space-y-2 border-t border-white/10 pt-4 text-sm">
                  {(
                    [
                      ['specFrame', t(`models.${m.id}.frame`)],
                      ['specGears', t(`models.${m.id}.gears`)],
                      ['specWeight', t(`models.${m.id}.weight`)],
                      ['specWheels', t(`models.${m.id}.wheels`)],
                    ] as const
                  ).map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-3">
                      <dt className="text-neutral-500">{t(`models.${k}`)}</dt>
                      <dd className="font-semibold">{v}</dd>
                    </div>
                  ))}
                </dl>
                <div className="mt-5 flex items-end justify-between gap-3">
                  <p>
                    <span className="block text-xs text-neutral-500">{t('models.from')}</span>
                    <span className="text-3xl font-extrabold text-yellow-400">{money(m.price)}</span>
                  </p>
                  {selected && (
                    <span className="flex items-center gap-1 rounded-full bg-yellow-400/15 px-3 py-1 text-xs font-bold text-yellow-300">
                      <Check size={14} weight="bold" />
                      {t('models.selected')}
                    </span>
                  )}
                </div>
                <button
                  onClick={() => addModel(m)}
                  className="mt-5 flex items-center justify-center gap-2 rounded-full bg-yellow-400 px-5 py-3 font-bold text-neutral-950 transition hover:bg-yellow-300"
                >
                  <ShoppingCart size={18} weight="bold" />
                  {justAdded === `model-${m.id}` ? t('models.added') : t('models.addToCart')}
                </button>
              </article>
            )
          })}
        </div>
      </section>

      {/* ----------------------------- configurator ---------------------------- */}
      <section id="build" className="border-y border-white/10 bg-white/[0.03]">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-20 lg:grid-cols-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-yellow-400">{t('build.eyebrow')}</p>
            <h2 className="mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl">{t('build.title')}</h2>
            <p className="mt-3 max-w-lg text-neutral-400">{t('build.subtitle')}</p>
            <BikeSvg color={buildHex} wheelDeg={0} crankDeg={35} className="mt-6 w-full" />
            <div className="mt-4 flex items-center justify-between rounded-2xl border border-white/10 bg-neutral-950 p-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-neutral-500">{t('build.total')}</p>
                <p className="text-4xl font-extrabold tabular-nums text-yellow-400">{money(buildPrice)}</p>
                <p className="mt-1 text-xs text-neutral-500">
                  {t('build.basePrice')}: {money(BASE_PRICE)}
                </p>
              </div>
              <button
                onClick={addBuild}
                className="flex items-center gap-2 rounded-full bg-yellow-400 px-5 py-3 font-bold text-neutral-950 transition hover:bg-yellow-300"
              >
                <ShoppingCart size={18} weight="bold" />
                {justAdded?.startsWith('custom-') ? t('build.added') : t('build.addToCart')}
              </button>
            </div>
          </div>

          <div className="space-y-8">
            <fieldset>
              <legend className="mb-3 text-sm font-bold uppercase tracking-wider text-neutral-300">{t('build.frameColor')}</legend>
              <div className="flex flex-wrap gap-3">
                {FRAME_COLORS.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setConfig((p) => ({ ...p, color: c.id }))}
                    aria-pressed={config.color === c.id}
                    className={`flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-semibold transition ${
                      config.color === c.id ? 'border-yellow-400 bg-yellow-400/10 text-yellow-300' : 'border-white/15 hover:border-white/40'
                    }`}
                  >
                    <span className="size-5 rounded-full border border-white/30" style={{ backgroundColor: c.hex }} />
                    {t(`build.colors.${c.id}`)}
                    <span className="text-xs text-neutral-400">{c.delta === 0 ? t('build.free') : `+${money(c.delta)}`}</span>
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="mb-3 text-sm font-bold uppercase tracking-wider text-neutral-300">{t('build.gears')}</legend>
              <div className="grid gap-2 sm:grid-cols-3">
                {GEAR_OPTIONS.map((g) => (
                  <button
                    key={g.id}
                    onClick={() => setConfig((p) => ({ ...p, gears: g.id }))}
                    aria-pressed={config.gears === g.id}
                    className={`rounded-2xl border p-4 text-start transition ${
                      config.gears === g.id ? 'border-yellow-400 bg-yellow-400/10' : 'border-white/15 hover:border-white/40'
                    }`}
                  >
                    <span className="block font-bold">{t(`build.gearOptions.${g.id}`)}</span>
                    <span className="mt-1 block text-sm text-neutral-400">
                      {g.delta === 0 ? t('build.free') : g.delta > 0 ? `+${money(g.delta)}` : money(g.delta)}
                    </span>
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="mb-3 text-sm font-bold uppercase tracking-wider text-neutral-300">{t('build.wheels')}</legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {WHEEL_OPTIONS.map((w) => (
                  <button
                    key={w.id}
                    onClick={() => setConfig((p) => ({ ...p, wheels: w.id }))}
                    aria-pressed={config.wheels === w.id}
                    className={`rounded-2xl border p-4 text-start transition ${
                      config.wheels === w.id ? 'border-yellow-400 bg-yellow-400/10' : 'border-white/15 hover:border-white/40'
                    }`}
                  >
                    <span className="block font-bold">{t(`build.wheelOptions.${w.id}`)}</span>
                    <span className="mt-1 block text-sm text-neutral-400">
                      {w.delta === 0 ? t('build.free') : `+${money(w.delta)}`}
                    </span>
                  </button>
                ))}
              </div>
            </fieldset>
          </div>
        </div>
      </section>

      {/* ------------------------------- footer -------------------------------- */}
      <footer className="mx-auto max-w-6xl px-4 py-12">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div>
            <p className="flex items-center gap-2 text-xl font-extrabold">
              <span className="grid size-9 place-items-center rounded-full bg-yellow-400 text-neutral-950">
                <Bicycle size={22} weight="bold" />
              </span>
              {t('header.brand')}
            </p>
            <p className="mt-2 text-sm text-neutral-400">{t('footer.tagline')}</p>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-neutral-500">{t('footer.disclaimer')}</p>
        </div>
        <p className="mt-8 border-t border-white/10 pt-6 text-xs text-neutral-600">
          © 2026 {t('header.brand')} · {t('footer.rights')} · {t('footer.demo')}
        </p>
      </footer>

      {/* ---------------------------- cart drawer ------------------------------ */}
      {cartOpen && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={t('cart.title')}>
          <button
            aria-label="Close cart"
            onClick={() => setCartOpen(false)}
            className="absolute inset-0 bg-black/70"
          />
          <aside className="absolute inset-y-0 end-0 flex w-full max-w-md flex-col bg-neutral-900 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 p-5">
              <h2 className="text-xl font-extrabold">{t('cart.title')}</h2>
              <button
                onClick={() => setCartOpen(false)}
                className="rounded-full border border-white/15 p-2 transition hover:border-yellow-400 hover:text-yellow-400"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            {orderPlaced ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
                <span className="grid size-14 place-items-center rounded-full bg-yellow-400 text-neutral-950">
                  <Check size={28} weight="bold" />
                </span>
                <h3 className="text-2xl font-extrabold">{t('cart.successTitle')}</h3>
                <p className="text-sm leading-relaxed text-neutral-400">{t('cart.successText')}</p>
                <button
                  onClick={() => {
                    setOrderPlaced(false)
                    setCartOpen(false)
                  }}
                  className="mt-2 rounded-full bg-yellow-400 px-6 py-3 font-bold text-neutral-950 transition hover:bg-yellow-300"
                >
                  {t('cart.continueShopping')}
                </button>
              </div>
            ) : cart.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
                <ShoppingCart size={44} className="text-neutral-600" />
                <p className="text-lg font-bold">{t('cart.empty')}</p>
                <p className="text-sm text-neutral-400">{t('cart.emptyHint')}</p>
              </div>
            ) : (
              <>
                <ul className="flex-1 space-y-3 overflow-y-auto p-5">
                  {cart.map((item) => (
                    <li key={item.key} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-bold">{item.name}</p>
                          <p className="mt-0.5 text-xs text-neutral-400">{item.detail}</p>
                          <p className="mt-1 text-sm text-neutral-400">
                            {money(item.price)} {t('cart.each')}
                          </p>
                        </div>
                        <button
                          onClick={() => setQty(item.key, 0)}
                          className="rounded-full p-1.5 text-neutral-400 transition hover:bg-red-500/20 hover:text-red-400"
                          aria-label={t('cart.remove')}
                        >
                          <Trash size={17} />
                        </button>
                      </div>
                      <div className="mt-3 flex items-center justify-between">
                        <div className="flex items-center gap-2 rounded-full border border-white/15">
                          <button
                            onClick={() => setQty(item.key, item.qty - 1)}
                            className="p-2 transition hover:text-yellow-400"
                            aria-label="Decrease quantity"
                          >
                            <Minus size={15} weight="bold" />
                          </button>
                          <span className="w-6 text-center font-bold tabular-nums">{item.qty}</span>
                          <button
                            onClick={() => setQty(item.key, item.qty + 1)}
                            className="p-2 transition hover:text-yellow-400"
                            aria-label="Increase quantity"
                          >
                            <Plus size={15} weight="bold" />
                          </button>
                        </div>
                        <p className="font-extrabold text-yellow-400">{money(item.price * item.qty)}</p>
                      </div>
                    </li>
                  ))}
                </ul>
                <div className="border-t border-white/10 p-5">
                  <div className="flex justify-between text-lg font-bold">
                    <span>{t('cart.subtotal')}</span>
                    <span className="text-yellow-400">{money(subtotal)}</span>
                  </div>
                  <p className="mt-1 text-xs text-neutral-500">{t('cart.demoNote')}</p>
                  <button
                    onClick={checkout}
                    className="mt-4 w-full rounded-full bg-yellow-400 py-3 font-bold text-neutral-950 transition hover:bg-yellow-300"
                  >
                    {t('cart.checkout')} — {money(subtotal)}
                  </button>
                  <button
                    onClick={() => setCart([])}
                    className="mt-2 w-full rounded-full border border-white/15 py-2.5 text-sm font-semibold transition hover:border-red-400 hover:text-red-400"
                  >
                    {t('cart.clear')}
                  </button>
                </div>
              </>
            )}
          </aside>
        </div>
      )}
    </div>
  )
}
