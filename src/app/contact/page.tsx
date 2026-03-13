"use client";

import { motion } from "framer-motion";
import {
  MapPin,
  Phone,
  Clock,
  Instagram,
  Facebook,
  CheckCircle2,
} from "lucide-react";
import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import { getSupabaseClient } from "../../lib/supabase";

type ContactForm = {
  name: string;
  email: string;
  phone: string;
  message: string;
};

const initialForm: ContactForm = {
  name: "",
  email: "",
  phone: "",
  message: "",
};

const days = [
  { label: "Sunday", key: 0, hours: "Closed" },
  { label: "Monday", key: 1, hours: "Closed" },
  { label: "Tuesday", key: 2, hours: "9:00 AM – 5:00 PM" },
  { label: "Wednesday", key: 3, hours: "9:00 AM – 5:00 PM" },
  { label: "Thursday", key: 4, hours: "9:00 AM – 5:00 PM" },
  { label: "Friday", key: 5, hours: "9:00 AM – 5:00 PM" },
  { label: "Saturday", key: 6, hours: "9:00 AM – 3:00 PM" },
];

export default function ContactPage() {
  const [form, setForm] = useState<ContactForm>(initialForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const todayKey = useMemo(() => new Date().getDay(), []);

  const handleChange = (
    field: keyof ContactForm,
    value: string
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      toast.error("Please fill in your name, email, and message.");
      return;
    }

    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email);
    if (!emailValid) {
      toast.error("Please enter a valid email address.");
      return;
    }

    setIsSubmitting(true);
    setShowSuccess(false);
    try {
      const supabase = getSupabaseClient();
      const { error } = await supabase.from("contact_messages").insert({
        name: form.name.trim(),
        email: form.email.trim(),
        message: form.message.trim(),
      });

      if (error) {
        console.error(error);
        throw new Error(error.message);
      }

      toast.success("Message sent! We'll get back to you soon.");
      setForm(initialForm);
      setShowSuccess(true);
    } catch (error: unknown) {
      console.error(error);
      const message =
        error instanceof Error ? error.message : "Something went wrong.";
      toast.error(`Could not send message: ${message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="min-h-screen bg-[#0a0a0a] text-white section-padding pt-24 pb-20"
    >
      <div className="section-max-width space-y-10">
        {/* Hero */}
        <section className="text-center space-y-4">
          <motion.h1
            className="font-[var(--font-bebas)] text-4xl sm:text-5xl md:text-6xl tracking-[0.22em]"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          >
            GET IN TOUCH
          </motion.h1>
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.4, ease: "easeOut", delay: 0.25 }}
            className="mx-auto h-px w-32 origin-center bg-[#c9a84c]"
          />
          <motion.p
            className="max-w-xl mx-auto text-sm sm:text-base text-[#a0a0a0]"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: "easeOut", delay: 0.3 }}
          >
            Have a question? Want to book a last-minute appointment? We got you.
          </motion.p>
        </section>

        {/* Two-column layout */}
        <section className="grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1.2fr)] items-start">
          {/* Left: shop info */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="space-y-6"
          >
            <div className="space-y-3">
              <h2 className="font-[var(--font-bebas)] text-2xl tracking-[0.22em] text-[#c9a84c]">
                FIND US
              </h2>
              <div className="space-y-3 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="h-4 w-4 text-[#c9a84c] mt-0.5" />
                  <p className="text-[#ffffff]">
                    1612-A 4th Ave
                    <br />
                    Conway, SC 29526
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="h-4 w-4 text-[#c9a84c]" />
                  <a
                    href="tel:+18434460720"
                    className="text-[#ffffff] hover:text-[#c9a84c] transition-colors"
                  >
                    (843) 446-0720
                  </a>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="h-4 w-4 text-[#c9a84c] mt-0.5" />
                  <div className="space-y-1 text-xs">
                    {days.map((day) => {
                      const isToday = todayKey === day.key;
                      const isClosed = day.hours === "Closed";
                      const colorClass = isToday
                        ? "text-[#c9a84c]"
                        : isClosed
                        ? "text-[#555555]"
                        : "text-[#ffffff]";
                      return (
                        <div
                          key={day.key}
                          className={`flex items-center justify-between gap-4 ${colorClass}`}
                        >
                          <span>{day.label}</span>
                          <span>{day.hours}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <a
                  href="#"
                  aria-label="Instagram"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[#c9a84c]/70 text-[#c9a84c] hover:bg-[#c9a84c] hover:text-black transition-colors"
                >
                  <Instagram className="h-4 w-4" />
                </a>
                <a
                  href="#"
                  aria-label="Facebook"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[#c9a84c]/70 text-[#c9a84c] hover:bg-[#c9a84c] hover:text-black transition-colors"
                >
                  <Facebook className="h-4 w-4" />
                </a>
              </div>
            </div>

            {/* Google Maps */}
            <div className="space-y-2">
              <div className="overflow-hidden rounded-xl border border-[#c9a84c]/70 shadow-[0_18px_45px_rgba(0,0,0,0.9)]">
                <iframe
                  title="CUT IT BARBER SHOP Location"
                  src="https://www.google.com/maps/embed/v1/place?key=YOUR_KEY&q=1612-A+4th+Ave,Conway,SC+29526"
                  width="100%"
                  height="300"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="w-full"
                />
              </div>
              <a
                href="https://maps.google.com/?q=1612-A+4th+Ave+Conway+SC+29526"
                target="_blank"
                rel="noreferrer"
                className="text-xs text-[#c9a84c] underline underline-offset-4"
              >
                Tap to open in Google Maps
              </a>
            </div>
          </motion.div>

          {/* Right: contact form */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="rounded-xl border border-[#222222] bg-[#0c0c0c] p-6 shadow-[0_18px_45px_rgba(0,0,0,0.9)]"
          >
            <h2 className="font-[var(--font-bebas)] text-2xl tracking-[0.22em] mb-4">
              SEND US A MESSAGE
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4 text-sm">
              <div className="space-y-1">
                <label className="text-xs uppercase tracking-[0.2em] text-[#a0a0a0]">
                  Full Name
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => handleChange("name", e.target.value)}
                  className="w-full rounded-lg border border-[#333333] bg-black/40 px-3 py-2 text-sm text-white outline-none focus:border-[#c9a84c]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs uppercase tracking-[0.2em] text-[#a0a0a0]">
                  Email Address
                </label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => handleChange("email", e.target.value)}
                  className="w-full rounded-lg border border-[#333333] bg-black/40 px-3 py-2 text-sm text-white outline-none focus:border-[#c9a84c]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs uppercase tracking-[0.2em] text-[#a0a0a0]">
                  Phone Number (optional)
                </label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => handleChange("phone", e.target.value)}
                  className="w-full rounded-lg border border-[#333333] bg-black/40 px-3 py-2 text-sm text-white outline-none focus:border-[#c9a84c]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs uppercase tracking-[0.2em] text-[#a0a0a0]">
                  Message
                </label>
                <textarea
                  rows={4}
                  value={form.message}
                  onChange={(e) => handleChange("message", e.target.value)}
                  className="w-full rounded-lg border border-[#333333] bg-black/40 px-3 py-2 text-sm text-white outline-none focus:border-[#c9a84c] resize-vertical"
                />
              </div>
              <button
                type="submit"
                disabled={isSubmitting}
                className="btn btn-primary w-full text-xs uppercase tracking-[0.24em] justify-center disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {isSubmitting ? "Sending..." : "Send Message"}
              </button>
              {showSuccess && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-2 text-xs text-emerald-400"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>We received your message!</span>
                </motion.div>
              )}
            </form>
          </motion.div>
        </section>
      </div>
    </motion.div>
  );
}

