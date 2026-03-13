 "use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ChevronDown, Star, Instagram, Facebook } from "lucide-react";

const heroVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: 0.2 + i * 0.15,
      duration: 0.6,
      ease: [0.16, 1, 0.3, 1] as [number, number, number, number],
    },
  }),
};

const sectionFadeIn = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: [0.16, 1, 0.3, 1] as [number, number, number, number],
    },
  },
};

 const testimonials = [
   {
     quote: "Demond is hands down the best barber in Conway. Never leaving.",
     name: "Marcus T.",
   },
   {
     quote:
       "My son refuses to go anywhere else. The attention to detail is unreal.",
     name: "Janet R.",
   },
   {
     quote:
       "Clean shop, great vibes, even better cuts. 10/10 every time.",
     name: "Kyle B.",
   },
 ];

export default function Home() {
   return (
     <motion.div
       initial={{ opacity: 0 }}
       animate={{ opacity: 1 }}
       transition={{ duration: 0.4 }}
       className="relative min-h-screen bg-black text-white"
     >
       {/* Hero */}
       <section
         className="relative flex min-h-screen items-center section-padding"
         style={{
           background:
             "radial-gradient(circle at top left, rgba(201,168,76,0.22), transparent 50%), radial-gradient(circle at bottom right, rgba(201,168,76,0.16), transparent 55%), #000000",
         }}
       >
         <div className="section-max-width relative z-10 flex flex-col items-center text-center gap-10">
           <div className="space-y-4">
             <motion.p
               className="text-xs uppercase tracking-[0.32em] text-[#c9a84c]"
               initial={{ opacity: 0, y: 10 }}
               animate={{ opacity: 1, y: 0 }}
               transition={{ delay: 0.15, duration: 0.5 }}
             >
               CUT IT BARBER SHOP · CONWAY, SC
             </motion.p>

             <div className="leading-[0.9] space-y-2 md:space-y-3">
               {["FRESH CUTS.", "CLEAN LINES.", "CONWAY'S BEST."].map(
                 (line, index) => (
                   <motion.h1
                     key={line}
                     className="font-[var(--font-bebas)] text-5xl sm:text-6xl md:text-7xl lg:text-8xl tracking-[0.18em]"
                     variants={heroVariants}
                     initial="hidden"
                     animate="visible"
                     custom={index}
                   >
                     {line}
                   </motion.h1>
                 )
               )}
             </div>

             <motion.p
               className="max-w-xl mx-auto text-sm sm:text-base text-[#a0a0a0]"
               initial={{ opacity: 0, y: 10 }}
               animate={{ opacity: 1, y: 0 }}
               transition={{ delay: 0.7, duration: 0.5 }}
             >
               Walk-ins welcome. Appointments preferred. Leave the chair with a
               cut that looks good today and grows out clean tomorrow.
             </motion.p>
           </div>

           <motion.div
             className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6"
             initial={{ opacity: 0, y: 10 }}
             animate={{ opacity: 1, y: 0 }}
             transition={{ delay: 0.9, duration: 0.5 }}
           >
             <Link href="/book" className="btn btn-primary text-xs uppercase tracking-[0.24em] px-8">
               Book Now
             </Link>
             <Link href="/services" className="btn btn-outline text-xs uppercase tracking-[0.24em] px-8">
               Our Services
             </Link>
           </motion.div>
         </div>

         {/* Scroll indicator */}
         <motion.div
           className="absolute inset-x-0 bottom-8 flex justify-center"
           initial={{ opacity: 0, y: 12 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ delay: 1.1, duration: 0.5 }}
         >
           <motion.div
             className="flex flex-col items-center gap-2 text-[#a0a0a0] text-[11px] uppercase tracking-[0.24em]"
             animate={{ y: [0, 6, 0] }}
             transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
           >
             <span>Scroll</span>
             <ChevronDown className="h-4 w-4 text-[#c9a84c]" />
           </motion.div>
         </motion.div>
       </section>

       {/* About */}
       <section className="bg-[#111111] py-20 sm:py-24">
         <div className="section-padding">
           <motion.div
             className="section-max-width grid gap-12 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1.4fr)] items-center"
             initial="hidden"
             whileInView="visible"
             viewport={{ once: true, amount: 0.25 }}
             variants={sectionFadeIn}
           >
             <div className="relative">
               <div className="pointer-events-none select-none">
                 <span className="font-[var(--font-bebas)] text-[110px] md:text-[140px] lg:text-[168px] leading-none tracking-[0.2em] text-[rgba(201,168,76,0.08)]">
                   EST.
                 </span>
               </div>
               <div className="absolute bottom-6 left-6">
                 <span className="font-[var(--font-bebas)] text-5xl md:text-6xl tracking-[0.22em] text-[#c9a84c]">
                   2020
                 </span>
               </div>
             </div>

             <div className="space-y-4 md:space-y-6">
               <h2 className="font-[var(--font-bebas)] text-3xl sm:text-4xl md:text-5xl tracking-[0.22em]">
                 MORE THAN JUST A HAIRCUT
               </h2>
               <p className="text-sm sm:text-base text-[#a0a0a0] leading-relaxed">
                 CUT IT BARBER SHOP has been serving Conway, SC with precision
                 cuts, clean fades, and unbeatable service. Whether you&apos;re
                 a regular or walking in for the first time, you&apos;ll leave
                 looking fresh every single time.
               </p>
               <p className="text-xs uppercase tracking-[0.26em] text-[#c9a84c]">
                 Sharp lines. Clean fades. Real conversation.
               </p>
             </div>
           </motion.div>
         </div>
       </section>

       {/* Testimonials */}
       <section className="bg-[#111111] py-20 sm:py-24">
         <div className="section-padding">
           <div className="section-max-width space-y-10">
             <motion.div
               className="space-y-3 text-center"
               initial="hidden"
               whileInView="visible"
               viewport={{ once: true, amount: 0.4 }}
               variants={sectionFadeIn}
             >
               <p className="text-xs uppercase tracking-[0.32em] text-[#c9a84c]">
                 Reviews
               </p>
               <h2 className="font-[var(--font-bebas)] text-3xl sm:text-4xl md:text-5xl tracking-[0.22em]">
                 WHAT PEOPLE SAY
               </h2>
             </motion.div>

             <motion.div
               className="grid gap-6 md:grid-cols-3"
               initial="hidden"
               whileInView="visible"
               viewport={{ once: true, amount: 0.25 }}
             >
               {testimonials.map((testimonial, index) => (
                 <motion.article
                   key={testimonial.name}
                   className="bg-[#0b0b0b] border border-white/5 rounded-xl p-6 sm:p-7 flex flex-col justify-between shadow-[0_18px_45px_rgba(0,0,0,0.85)]"
                   variants={sectionFadeIn}
                   transition={{
                     duration: 0.6,
                     delay: 0.1 + index * 0.12,
                     ease: "easeOut",
                   }}
                 >
                   <div className="flex items-center gap-1.5 text-[#c9a84c] mb-4">
                     {Array.from({ length: 5 }).map((_, starIndex) => (
                       <Star
                         key={starIndex}
                         className="h-4 w-4 fill-[#c9a84c]"
                       />
                     ))}
                   </div>
                   <p className="text-sm italic text-[#a0a0a0] mb-4">
                     &ldquo;{testimonial.quote}&rdquo;
                   </p>
                   <p className="text-sm font-semibold text-white">
                     {testimonial.name}
                   </p>
                 </motion.article>
               ))}
             </motion.div>
           </div>
         </div>
       </section>

       {/* Footer */}
       <footer className="bg-black border-t border-[rgba(201,168,76,0.45)] pt-10 pb-6">
         <div className="section-padding">
           <div className="section-max-width space-y-8">
             <div className="grid gap-8 md:grid-cols-3">
               {/* Logo + tagline */}
               <div className="space-y-3">
                 <div className="flex items-center gap-2">
                   <span className="font-[var(--font-bebas)] text-2xl tracking-[0.22em] text-[#c9a84c]">
                     CUT IT
                   </span>
                 </div>
                 <p className="text-xs text-[#a0a0a0] max-w-xs">
                   CUT IT BARBER SHOP LLC – delivering sharp fades, clean lines,
                   and a barbershop experience that keeps Conway coming back.
                 </p>
               </div>

               {/* Quick links */}
               <div>
                 <h3 className="text-xs uppercase tracking-[0.22em] text-[#a0a0a0] mb-3">
                   Quick Links
                 </h3>
                 <div className="flex flex-col gap-2 text-sm">
                   <Link
                     href="/"
                     className="text-[#a0a0a0] hover:text-white transition-colors"
                   >
                     Home
                   </Link>
                   <Link
                     href="/services"
                     className="text-[#a0a0a0] hover:text-white transition-colors"
                   >
                     Services
                   </Link>
                   <Link
                     href="/book"
                     className="text-[#a0a0a0] hover:text-white transition-colors"
                   >
                     Book Now
                   </Link>
                   <Link
                     href="/contact"
                     className="text-[#a0a0a0] hover:text-white transition-colors"
                   >
                     Contact
                   </Link>
                 </div>
               </div>

               {/* Contact */}
               <div className="space-y-3 text-sm">
                 <h3 className="text-xs uppercase tracking-[0.22em] text-[#a0a0a0]">
                   Visit The Shop
                 </h3>
                 <p className="text-[#a0a0a0]">
                   1612-A 4th Ave
                   <br />
                   Conway, SC 29526
                 </p>
                 <p className="text-[#a0a0a0]">
                   Phone:{" "}
                   <a
                     href="tel:+18434460720"
                     className="hover:text-[#c9a84c] transition-colors"
                   >
                     (843) 446-0720
                   </a>
                 </p>
                 <div className="space-y-1 text-[#a0a0a0]">
                   <p className="text-xs uppercase tracking-[0.22em]">
                     Hours
                   </p>
                   <p>Mon–Fri: 9:00 AM – 7:00 PM</p>
                   <p>Sat: 8:00 AM – 5:00 PM</p>
                   <p>Sun: Closed</p>
                 </div>
                 <div className="flex items-center gap-3 pt-1">
                   <button
                     type="button"
                     className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 text-white hover:border-[#c9a84c] hover:text-[#c9a84c] transition-colors"
                     aria-label="Instagram"
                   >
                     <Instagram className="h-4 w-4" />
                   </button>
                   <button
                     type="button"
                     className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 text-white hover:border-[#c9a84c] hover:text-[#c9a84c] transition-colors"
                     aria-label="Facebook"
                   >
                     <Facebook className="h-4 w-4" />
                   </button>
                 </div>
               </div>
             </div>

             <div className="border-t border-white/5 pt-4 text-xs text-[#a0a0a0] flex flex-col sm:flex-row items-center justify-between gap-4">
               <p>© 2025 CUT IT BARBER SHOP LLC. All rights reserved.</p>
               <p className="text-[10px] uppercase tracking-[0.26em] text-[#a0a0a0]">
                 Fresh cuts · Clean lines · Conway, SC
               </p>
             </div>
           </div>
         </div>
       </footer>
     </motion.div>
   );
 }

