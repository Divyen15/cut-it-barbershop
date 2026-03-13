 "use client";

import { motion } from "framer-motion";
import { Scissors, CreditCard } from "lucide-react";
import Link from "next/link";
import { SERVICES } from "../../lib/services";

const cardVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: 0.15 + i * 0.1,
      duration: 0.4,
      ease: [0.16, 1, 0.3, 1] as [number, number, number, number],
    },
  }),
};

export default function ServicesPage() {
  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      {/* Hero */}
      <section className="section-padding pt-16 pb-12 sm:pt-20 sm:pb-16">
        <div className="section-max-width text-center space-y-4">
          <motion.h1
            className="font-[var(--font-bebas)] text-4xl sm:text-5xl md:text-6xl tracking-[0.22em]"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          >
            OUR SERVICES
          </motion.h1>
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.4, ease: "easeOut", delay: 0.3 }}
            className="mx-auto h-px w-32 origin-center bg-[#c9a84c]"
          />
          <motion.p
            className="max-w-xl mx-auto text-sm sm:text-base text-[#a0a0a0]"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: "easeOut", delay: 0.35 }}
          >
            Every cut is crafted with precision. Every client leaves looking
            fresh.
          </motion.p>
        </div>
      </section>

      {/* Services grid */}
      <section className="section-padding pb-16">
        <div className="section-max-width grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((service, index) => (
            <motion.article
              key={service.id}
              className="relative flex flex-col justify-between rounded-xl bg-[#111111] border-l-4 border-[#c9a84c] px-5 py-5 sm:px-6 sm:py-6 shadow-[0_18px_40px_rgba(0,0,0,0.85)] hover:-translate-y-1 hover:shadow-[0_26px_60px_rgba(0,0,0,0.95)] transition-transform transition-shadow duration-200"
              variants={cardVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.3 }}
              custom={index}
            >
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-black/60 border border-[#c9a84c]/70 text-[#c9a84c]">
                    <Scissors className="h-4 w-4" />
                  </div>
                  <h2 className="font-[var(--font-bebas)] text-xl tracking-[0.18em]">
                    {service.name}
                  </h2>
                </div>
                <span className="rounded-full bg-[#c9a84c] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-black">
                  {service.duration}
                </span>
              </div>
              <div className="mb-3">
                <p className="text-sm font-semibold text-[#c9a84c]">
                  {service.price}
                </p>
              </div>
              <p className="text-xs text-[#a0a0a0] leading-relaxed">
                {service.description}
              </p>
            </motion.article>
          ))}
        </div>
      </section>

      {/* Payment banner */}
      <section className="mt-4">
        <div className="bg-[#c9a84c] text-black">
          <div className="section-padding">
            <div className="section-max-width flex flex-col items-start justify-between gap-3 py-6 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-black/10 text-black">
                  <CreditCard className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.18em]">
                    Online payments coming soon
                  </p>
                  <p className="text-xs text-black/80">
                    All payments are currently collected in-store. We accept
                    cash and card. Thank you for your patience.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-[#0a0a0a] py-12">
        <div className="section-padding">
          <div className="section-max-width text-center space-y-4">
            <p className="text-xs uppercase tracking-[0.24em] text-[#a0a0a0]">
              Ready to book your appointment?
            </p>
            <Link href="/book">
              <button
                type="button"
                className="btn btn-primary text-xs uppercase tracking-[0.24em] px-10"
              >
                Book Now
              </button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

