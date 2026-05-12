import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Sparkles, Layers, Bell, Users, RotateCcw, ChevronDown, ChevronUp,
  Zap, Shield, Globe, ArrowRight, Check
} from "lucide-react";
import HeroIllustration from "../components/HeroIllustration.jsx";
import Hero3D from "../components/Hero3D.jsx";
import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";

/* ── Stagger animation helpers ── */
const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06 } },
};
const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.21, 1.02, 0.73, 0.99] } },
};

/* ── Magnetic button hook ── */
function useMagnetic(ref) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    function onMove(e) {
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX - cx) * 0.22;
      const dy = (e.clientY - cy) * 0.30;
      el.style.transform = `translate(${dx}px, ${dy}px)`;
    }
    function onLeave() {
      el.style.transform = "translate(0, 0)";
    }
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, [ref]);
}

/* ── Counter component ── */
function Counter({ target, suffix = "" }) {
  const ref = useRef(null);
  const [val, setVal] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          const start = performance.now();
          const duration = 1400;
          function tick(now) {
            const t = Math.min((now - start) / duration, 1);
            const ease = 1 - Math.pow(1 - t, 4); // easeOutQuart
            setVal(Math.round(ease * target));
            if (t < 1) requestAnimationFrame(tick);
          }
          requestAnimationFrame(tick);
          observer.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [target]);

  return (
    <span ref={ref} className="count-up text-gradient text-5xl font-bold" data-counter={target}>
      {val.toLocaleString()}{suffix}
    </span>
  );
}

/* ── FAQ item ── */
function FAQItem({ question, answer }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="card p-5 cursor-pointer" onClick={() => setOpen(!open)}>
      <div className="flex items-center justify-between">
        <h4 className="font-semibold text-gray-900">{question}</h4>
        {open ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
      </div>
      {open && <p className="mt-3 text-sm text-gray-600 leading-relaxed">{answer}</p>}
    </div>
  );
}

/* ── Testimonial carousel ── */
const testimonials = [
  { name: "Mira Patel", role: "Design Lead", quote: "Found three brands I now order from monthly. The picks are that accurate.", avatar: "https://api.dicebear.com/7.x/beam/svg?seed=Mira Patel" },
  { name: "James Okafor", role: "Sustainability Blogger", quote: "Finally a marketplace that filters by values, not just price.", avatar: "https://api.dicebear.com/7.x/beam/svg?seed=James Okafor" },
  { name: "Sofia Reyes", role: "Small Business Owner", quote: "Price Radar saved me hundreds. I set alerts and wait for the right moment.", avatar: "https://api.dicebear.com/7.x/beam/svg?seed=Sofia Reyes" },
];

function TestimonialCarousel() {
  const [active, setActive] = useState(0);
  const timerRef = useRef(null);

  useEffect(() => {
    timerRef.current = setInterval(() => {
      setActive((prev) => (prev + 1) % testimonials.length);
    }, 6000);
    return () => clearInterval(timerRef.current);
  }, []);

  function pause() { clearInterval(timerRef.current); }
  function resume() {
    timerRef.current = setInterval(() => {
      setActive((prev) => (prev + 1) % testimonials.length);
    }, 6000);
  }

  return (
    <div className="grid md:grid-cols-3 gap-6" onMouseEnter={pause} onMouseLeave={resume}>
      {testimonials.map((t, i) => (
        <motion.div
          key={t.name}
          className="card p-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: i === active ? 1 : 0.5, y: 0, scale: i === active ? 1.02 : 1 }}
          transition={{ duration: 0.5 }}
        >
          <div className="flex items-center gap-3 mb-4">
            <img src={t.avatar} alt={t.name} className="w-12 h-12 rounded-full" />
            <div>
              <p className="font-semibold text-gray-900 text-sm">{t.name}</p>
              <p className="text-xs text-gray-500">{t.role}</p>
            </div>
          </div>
          <p className="text-gray-600 text-sm leading-relaxed">"{t.quote}"</p>
        </motion.div>
      ))}
    </div>
  );
}

/* ── Main Landing Page ── */
export default function LandingPage() {
  const ctaRef = useRef(null);
  useMagnetic(ctaRef);

  // Cursor-aware aurora
  useEffect(() => {
    function onPointerMove(e) {
      document.documentElement.style.setProperty("--mx", `${e.clientX}px`);
      document.documentElement.style.setProperty("--my", `${e.clientY}px`);
    }
    window.addEventListener("pointermove", onPointerMove);
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, []);

  const features = [
    { icon: Sparkles, title: "Smart Pick Engine", desc: "AI reads your taste profile and surfaces products matched to your values, categories, and price range." },
    { icon: Layers, title: "Craft Collections", desc: "Organize finds into themed collections. Share them publicly or keep them private." },
    { icon: Bell, title: "Price Radar", desc: "Set a target price on any product. Get notified when it drops." },
    { icon: Users, title: "Social Shelf", desc: "Build public shelves. Follow tastemakers. Discover through people, not algorithms alone." },
    { icon: RotateCcw, title: "One-Tap Reorder", desc: "Loved your last order? Reorder the entire thing in one tap at current prices." },
    { icon: Globe, title: "Local-first", desc: "Filter by region. Support makers near you. See what ships fast." },
  ];

  const steps = [
    { num: "01", title: "Tell us what matters", desc: "Set your values, categories, and budget in 30 seconds." },
    { num: "02", title: "Get curated picks", desc: "Our engine scans hundreds of indie brands and returns your matches." },
    { num: "03", title: "Order and share", desc: "Buy directly. Build shelves. Help others find what you found." },
  ];

  const faqs = [
    { question: "How does the recommendation engine work?", answer: "It combines your taste profile — values, preferred categories, price range, and location — with product metadata from our catalog. An AI model scores and ranks every product for you." },
    { question: "Is Pickcraft free?", answer: "The free plan gives you full access to browsing, collections, and social shelves. Pro adds unlimited price alerts and priority AI picks." },
    { question: "How do you choose which brands to feature?", answer: "We vet every brand for quality, transparency, and fair practices. Most are independent, many are certified sustainable." },
    { question: "Can I sell on Pickcraft?", answer: "Not yet. We're building a brand portal. Leave your email and we'll reach out when it's ready." },
  ];

  return (
    <div className="min-h-screen">
      <Navbar />

      {/* ── HERO ── */}
      <section className="cursor-glow aurora-bg noise relative overflow-hidden min-h-[88vh] flex items-center">
        <div className="absolute inset-0 -z-10 pointer-events-none opacity-90">
          <Hero3D />
        </div>

        <div className="max-w-6xl mx-auto px-6 py-24 w-full">
          <motion.div variants={stagger} initial="hidden" animate="visible" className="flex flex-col lg:flex-row items-center gap-12">
            <div className="flex-1 text-center lg:text-left">
              <motion.div variants={fadeUp}>
                <span className="pill pulse-glow inline-flex items-center gap-1.5 mb-6">
                  <span className="text-xs">◆</span> Now in beta
                </span>
              </motion.div>

              <motion.h1 variants={fadeUp} className="text-gradient text-6xl md:text-7xl font-bold tracking-tight leading-[1.05] mb-6">
                Curated for the way you actually shop.
              </motion.h1>

              <motion.p variants={fadeUp} className="text-xl text-gray-600 max-w-2xl mb-8">
                AI-matched products from independent brands. Filtered by your values, not ad spend.
              </motion.p>

              <motion.div variants={fadeUp} className="flex flex-wrap gap-4 justify-center lg:justify-start">
                <Link to="/register" ref={ctaRef} className="btn-primary magnetic pulse-glow inline-flex items-center gap-2 px-6 py-3 text-base font-semibold">
                  Start free <ArrowRight className="w-4 h-4" />
                </Link>
                <a href="#features" className="btn-secondary inline-flex items-center gap-2 px-6 py-3 text-base font-semibold">
                  See how it works
                </a>
              </motion.div>
            </div>

            <motion.div variants={fadeUp} className="flex-1 max-w-xl">
              <HeroIllustration className="w-full max-w-2xl mx-auto rounded-2xl shadow-2xl" />
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ── TRUSTED BY ── */}
      <section className="py-12 border-b border-white/10">
        <p className="text-center text-xs font-medium text-gray-400 uppercase tracking-widest mb-6">Brands on Pickcraft</p>
        <div className="overflow-hidden">
          <div className="animate-marquee flex gap-12 opacity-60">
            {[
              "Terracotta Studio", "Verdant Goods", "Solstice Roasters",
              "Nomad Thread", "Inkwell Press", "Dusk & Bloom",
              "Terracotta Studio", "Verdant Goods", "Solstice Roasters",
              "Nomad Thread", "Inkwell Press", "Dusk & Bloom",
            ].map((name, i) => (
              <span key={i} className="text-sm font-medium text-gray-500 whitespace-nowrap hover:text-gray-900 transition-colors">
                {name}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section id="features" className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} variants={stagger} className="text-center mb-16">
            <motion.p variants={fadeUp} className="pill inline-block mb-4">Features</motion.p>
            <motion.h2 variants={fadeUp} className="text-4xl md:text-5xl font-bold tracking-tight text-gray-900 mb-4">
              Everything in one place.
            </motion.h2>
            <motion.p variants={fadeUp} className="text-lg text-gray-500 max-w-xl mx-auto">
              Browse, collect, track prices, share, and reorder — without leaving Pickcraft.
            </motion.p>
          </motion.div>

          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-50px" }} variants={stagger} className="grid md:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                variants={fadeUp}
                whileHover={{ y: -4, scale: 1.01 }}
                whileTap={{ scale: 0.97 }}
                className="card tilt-on-hover p-6"
                style={{ "--i": i }}
              >
                <div className="w-10 h-10 rounded-lg flex items-center justify-center mb-4" style={{ background: "var(--brand)", color: "white" }}>
                  <f.icon className="w-5 h-5" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{f.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="text-center mb-16">
            <motion.p variants={fadeUp} className="pill inline-block mb-4">How it works</motion.p>
            <motion.h2 variants={fadeUp} className="text-4xl md:text-5xl font-bold tracking-tight text-gray-900 mb-4">
              Three steps. Done.
            </motion.h2>
          </motion.div>

          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="grid md:grid-cols-3 gap-8 relative">
            {/* Connecting line */}
            <div className="hidden md:block absolute top-12 left-[16.66%] right-[16.66%] h-0.5" style={{ background: "linear-gradient(90deg, var(--brand), var(--accent))" }} />

            {steps.map((s, i) => (
              <motion.div key={s.num} variants={fadeUp} className="text-center relative">
                <div className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4 text-white font-bold text-sm relative z-10" style={{ background: "var(--brand)" }}>
                  {s.num}
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{s.title}</h3>
                <p className="text-sm text-gray-500">{s.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── STATS ── */}
      <section className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { value: 1247, suffix: "", label: "Products curated" },
              { value: 86, suffix: "", label: "Independent brands" },
              { value: 94, suffix: "%", label: "Match accuracy" },
              { value: 12000, suffix: "+", label: "Happy members" },
            ].map((stat) => (
              <motion.div key={stat.label} variants={fadeUp}>
                <Counter target={stat.value} suffix={stat.suffix} />
                <p className="text-sm text-gray-500 mt-2">{stat.label}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── PRICING ── */}
      <section id="pricing" className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="text-center mb-16">
            <motion.p variants={fadeUp} className="pill inline-block mb-4">Pricing</motion.p>
            <motion.h2 variants={fadeUp} className="text-4xl md:text-5xl font-bold tracking-tight text-gray-900 mb-4">
              Simple, honest pricing.
            </motion.h2>
          </motion.div>

          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="grid md:grid-cols-3 gap-6 items-start">
            {[
              {
                name: "Free",
                price: "$0",
                period: "forever",
                features: ["Browse all products", "3 collections", "Social shelves", "Basic recommendations"],
                cta: "Get started",
                popular: false,
              },
              {
                name: "Pro",
                price: "$9",
                period: "/month",
                features: ["Everything in Free", "Unlimited collections", "Price Radar alerts", "Priority AI picks", "Early access to drops"],
                cta: "Start free trial",
                popular: true,
              },
              {
                name: "Team",
                price: "$29",
                period: "/month",
                features: ["Everything in Pro", "5 team members", "Shared collections", "Brand analytics", "API access"],
                cta: "Contact us",
                popular: false,
              },
            ].map((plan) => (
              <motion.div
                key={plan.name}
                variants={fadeUp}
                whileHover={{ y: -4, scale: 1.01 }}
                className={`card p-8 relative ${plan.popular ? "ring-2 scale-105 animate-glow" : ""}`}
                style={plan.popular ? { "--tw-ring-color": "rgba(30, 58, 95, 0.4)" } : {}}
              >
                {plan.popular && (
                  <span className="pill absolute -top-3 left-1/2 -translate-x-1/2 text-xs">Most Popular</span>
                )}
                <h3 className="font-semibold text-gray-900 text-lg mb-1">{plan.name}</h3>
                <div className="flex items-baseline gap-1 mb-6">
                  <span className="text-4xl font-bold text-gray-900">{plan.price}</span>
                  <span className="text-sm text-gray-500">{plan.period}</span>
                </div>
                <ul className="space-y-3 mb-8">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm text-gray-600">
                      <Check className="w-4 h-4 flex-shrink-0" style={{ color: "var(--brand)" }} />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link
                  to="/register"
                  className={`block text-center py-2.5 rounded-lg font-semibold text-sm transition-all ${plan.popular ? "btn-primary pulse-glow" : "btn-secondary"}`}
                >
                  {plan.cta}
                </Link>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="text-center mb-16">
            <motion.p variants={fadeUp} className="pill inline-block mb-4">Testimonials</motion.p>
            <motion.h2 variants={fadeUp} className="text-4xl md:text-5xl font-bold tracking-tight text-gray-900 mb-4">
              People use it. They like it.
            </motion.h2>
          </motion.div>
          <TestimonialCarousel />
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className="py-24 px-6">
        <div className="max-w-3xl mx-auto">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="text-center mb-12">
            <motion.p variants={fadeUp} className="pill inline-block mb-4">FAQ</motion.p>
            <motion.h2 variants={fadeUp} className="text-4xl font-bold tracking-tight text-gray-900">
              Questions answered.
            </motion.h2>
          </motion.div>
          <div className="space-y-3">
            {faqs.map((faq) => (
              <FAQItem key={faq.question} question={faq.question} answer={faq.answer} />
            ))}
          </div>
        </div>
      </section>

      {/* ── FINAL CTA ── */}
      <section className="aurora-bg noise py-24 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-gray-900 mb-4">
            Start finding things worth buying.
          </h2>
          <p className="text-lg text-gray-600 mb-8 max-w-xl mx-auto">
            Join thousands of people who shop with intention.
          </p>
          <Link to="/register" className="btn-primary pulse-glow inline-flex items-center gap-2 px-8 py-4 text-base font-semibold">
            Get started free <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}