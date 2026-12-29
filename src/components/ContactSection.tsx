import { useEffect, useRef, useState, type FormEvent } from "react";
import { CheckCircle2, Mail, MapPin, Phone } from "lucide-react";
import { SOCIETY_COPY } from "../data/societyData";
import { CINEMA_EASE, getGsap } from "../lib/gsapSetup";
import { validateContactDraft } from "../utils/deckLogic";
import { ContactDoveArc } from "./ContactDoveArc";

export function ContactSection() {
  const sectionRef = useRef<HTMLElement>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState("Conference Inquiry");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<{ name?: string; email?: string; message?: string }>({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const { gsap } = getGsap();
    const ctx = gsap.context(() => {
      gsap.from(".contact-reveal", {
        y: 30,
        opacity: 0,
        duration: 1.0,
        stagger: 0.11,
        ease: CINEMA_EASE,
        clearProps: "transform",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 80%",
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const result = validateContactDraft({ name, email, topic, message });
    if (!result.valid) {
      setErrors(result.errors);
      setSubmitted(false);
      return;
    }
    setErrors({});
    setSubmitted(true);
  };

  return (
    <section
      id="contact"
      ref={sectionRef}
      data-nav-theme="alabaster"
      className="relative z-40 bg-[#f1ede4] text-[#2a1415] pt-14 sm:pt-28 pb-8 sm:pb-14 px-4 sm:px-10 overflow-x-clip"
    >
      <div className="max-w-[1280px] 2xl:max-w-[1400px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-12 items-start">
        {/* Left: Secretariat Info */}
        <div className="contact-reveal lg:col-span-5 flex flex-col items-start gap-6">
          <span className="inline-block -rotate-1 bg-[#d4c8b2] text-[#4e0b0c] font-serif italic font-medium text-2xl px-4 py-0.5 rounded-[3px]">
            Secretariat Desk
          </span>

          <h2 className="font-display font-medium text-[clamp(2.4rem,4.8vw,4rem)] leading-[1.02] text-[#4e0b0c]">
            Write to the{" "}
            <span className="font-serif italic font-normal text-[#6a494a]">Secretariat.</span>
          </h2>

          <p className="font-body text-[1.06rem] leading-[1.76] text-[#5d4546]">
            Whether you are a visiting delegate, faculty coordinator, or partner institution, reach
            out directly to the RNSIT Model United Nations Society desk.
          </p>

          <div className="w-full flex flex-col gap-4 pt-5 border-t border-[#4e0b0c]/14 text-base font-body text-[#2a1415]">
            <div className="flex items-start gap-3">
              <MapPin size={17} className="text-[#4e0b0c] mt-1 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-semibold text-[#4e0b0c]">{SOCIETY_COPY.contact.campusTitle}</p>
                <p className="text-[#5d4546] leading-[1.55]">{SOCIETY_COPY.contact.campusLine}</p>
              </div>
            </div>

            <a
              href={`mailto:${SOCIETY_COPY.contact.email}`}
              className="flex items-center gap-3 text-[#4e0b0c] hover:text-[#6a494a] transition-colors font-medium"
            >
              <Mail size={17} className="text-[#4e0b0c] shrink-0" aria-hidden="true" />
              <span>{SOCIETY_COPY.contact.email}</span>
            </a>

            <div className="flex flex-col gap-2 pt-1">
              {SOCIETY_COPY.contact.leads.map((lead) => (
                <a
                  key={lead.name}
                  href={lead.href}
                  className="flex items-center gap-3 text-[#4e0b0c] hover:text-[#6a494a] transition-colors"
                >
                  <Phone size={15} className="text-[#4e0b0c] shrink-0" aria-hidden="true" />
                  <span>
                    <strong className="font-semibold">{lead.name}</strong> ·{" "}
                    <span className="font-arch text-sm tracking-wider">{lead.phone}</span>
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Clean Alabaster Editorial Form Card */}
        <div className="contact-reveal lg:col-span-7 bg-[#f8f6f2] border border-[#4e0b0c]/14 rounded-[20px] sm:rounded-[24px] p-5 sm:p-10 shadow-[0_28px_60px_-38px_rgba(78,11,12,0.24)]">
          {submitted ? (
            <div className="py-10 flex flex-col items-center text-center gap-4">
              <CheckCircle2 size={40} className="text-[#4e0b0c]" strokeWidth={1.6} />
              <h3 className="font-display font-semibold text-3xl text-[#4e0b0c]">Message recorded</h3>
              <p className="font-body text-[1.04rem] text-[#5d4546] max-w-md leading-[1.68]">
                Thank you, {name}. Your note regarding {topic.toLowerCase()} has been prepared. You
                can also reach us directly at{" "}
                <a
                  href={`mailto:${SOCIETY_COPY.contact.email}`}
                  className="text-[#4e0b0c] underline"
                >
                  {SOCIETY_COPY.contact.email}
                </a>
                .
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setName("");
                  setEmail("");
                  setMessage("");
                }}
                className="editorial-link mt-2 font-arch font-semibold text-xs uppercase tracking-[0.14em] text-[#4e0b0c] cursor-pointer"
              >
                Send another note
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <label className="flex flex-col gap-1.5">
                  <span className="font-arch text-xs font-semibold uppercase tracking-[0.14em] text-[#6a494a]">
                    Full Name
                  </span>
                  <input
                    type="text"
                    name="name"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="bg-[#f1ede4] border border-[#4e0b0c]/16 focus:border-[#4e0b0c] rounded-xl px-4 py-3 font-body text-[1rem] text-[#2a1415] outline-none transition-colors"
                  />
                  {errors.name && (
                    <span className="font-body text-xs text-[#4e0b0c]">{errors.name}</span>
                  )}
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-arch text-xs font-semibold uppercase tracking-[0.14em] text-[#6a494a]">
                    Email Address
                  </span>
                  <input
                    type="email"
                    name="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="bg-[#f1ede4] border border-[#4e0b0c]/16 focus:border-[#4e0b0c] rounded-xl px-4 py-3 font-body text-[1rem] text-[#2a1415] outline-none transition-colors"
                  />
                  {errors.email && (
                    <span className="font-body text-xs text-[#4e0b0c]">{errors.email}</span>
                  )}
                </label>
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="font-arch text-xs font-semibold uppercase tracking-[0.14em] text-[#6a494a]">
                  Subject
                </span>
                <select
                  name="topic"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="bg-[#f1ede4] border border-[#4e0b0c]/16 focus:border-[#4e0b0c] rounded-xl px-4 py-3 font-body text-[1rem] text-[#2a1415] outline-none transition-colors"
                >
                  <option>Conference Inquiry</option>
                  <option>Institutional Collaboration</option>
                  <option>Press &amp; Partnerships</option>
                  <option>General Inquiry</option>
                </select>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-arch text-xs font-semibold uppercase tracking-[0.14em] text-[#6a494a]">
                  Message
                </span>
                <textarea
                  name="message"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write your question or inquiry"
                  className="bg-[#f1ede4] border border-[#4e0b0c]/16 focus:border-[#4e0b0c] rounded-xl px-4 py-3 font-body text-[1rem] text-[#2a1415] outline-none resize-y transition-colors"
                />
                {errors.message && (
                  <span className="font-body text-xs text-[#4e0b0c]">{errors.message}</span>
                )}
              </label>

              <div className="pt-2">
                <button
                  type="submit"
                  className="diplomatic-btn w-full sm:w-auto bg-[#4e0b0c] hover:bg-[#6a494a] text-[#f0ede7] font-arch font-semibold text-sm uppercase tracking-[0.16em] px-8 py-3.5 rounded-full cursor-pointer shadow-[0_14px_30px_-16px_rgba(78,11,12,0.5)]"
                >
                  Send Inquiry
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Theme-Matched Living Peace Dove Gliding Along a Semicircular Horizon Above the Footer */}
      <div className="mt-8 sm:mt-12 -mb-5 sm:-mb-8 flex justify-center">
        <ContactDoveArc />
      </div>
    </section>
  );
}
