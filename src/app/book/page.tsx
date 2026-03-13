"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Scissors } from "lucide-react";
import { format, addMonths, startOfMonth, endOfMonth, eachDayOfInterval, isBefore, isSameDay, isToday, isAfter } from "date-fns";
import toast from "react-hot-toast";
import { SERVICES, type Service } from "../../lib/services";
import { getSupabaseClient } from "../../lib/supabase";
import Link from "next/link";
import { LoadingSpinner } from "../../components/LoadingSpinner";

type Step = 1 | 2 | 3 | 4;

type GuestInfo = {
  firstName: string;
  lastName: string;
  email: string;
};

type AuthMode = "guest" | "account";
type AccountTab = "signin" | "signup";

type BookedSlotResponse = {
  bookedTimes: string[];
};

const steps: { id: Step; label: string }[] = [
  { id: 1, label: "Service" },
  { id: 2, label: "Date & Time" },
  { id: 3, label: "Your Info" },
  { id: 4, label: "Confirm" },
];

const dayLabels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function getTimeSlotsForDate(date: Date): string[] {
  const day = date.getDay(); // 0 = Sunday, 6 = Saturday

  // Closed on Sunday (0) and Monday (1)
  if (day === 0 || day === 1) return [];

  const slots: string[] = [];
  const startHour = 9;
  const isSaturday = day === 6;
  const endHour = isSaturday ? 15 : 17;

  for (let hour = startHour; hour < endHour; hour++) {
    for (let minute of [0, 30]) {
      if (hour === endHour - 1 && minute === 30 && isSaturday) {
        // last slot 2:30 PM on Saturday
        if (hour === 14 && minute === 30) {
          slots.push(`${hour.toString().padStart(2, "0")}:${minute.toString().padStart(2, "0")}`);
        }
      } else {
        slots.push(`${hour.toString().padStart(2, "0")}:${minute.toString().padStart(2, "0")}`);
      }
    }
  }

  return slots;
}

function formatTimeLabel(time: string): string {
  const [hours, minutes] = time.split(":").map(Number);
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return format(date, "h:mm a");
}

export default function BookPage() {
  const [step, setStep] = useState<Step>(1);

  const [selectedService, setSelectedService] = useState<Service | null>(null);

  const [currentMonth, setCurrentMonth] = useState<Date>(startOfMonth(new Date()));
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [isLoadingSlots, setIsLoadingSlots] = useState(false);
  const [bookedTimes, setBookedTimes] = useState<string[]>([]);

  const [authMode, setAuthMode] = useState<AuthMode>("guest");
  const [accountTab, setAccountTab] = useState<AccountTab>("signin");
  const [authLoading, setAuthLoading] = useState(false);
  const [currentUser, setCurrentUser] = useState<{
    id: string;
    email: string;
    fullName?: string | null;
  } | null>(null);

  const [guestInfo, setGuestInfo] = useState<GuestInfo>({
    firstName: "",
    lastName: "",
    email: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successState, setSuccessState] = useState(false);

  const daysInMonth = useMemo(
    () =>
      eachDayOfInterval({
        start: startOfMonth(currentMonth),
        end: endOfMonth(currentMonth),
      }),
    [currentMonth]
  );

  const canGoPrevMonth = useMemo(() => {
    const startThisMonth = startOfMonth(new Date());
    return isAfter(currentMonth, startThisMonth);
  }, [currentMonth]);

  useEffect(() => {
    if (!selectedDate) return;

    const controller = new AbortController();
    const fetchSlots = async () => {
      try {
        setIsLoadingSlots(true);
        setBookedTimes([]);

        const isoDate = format(selectedDate, "yyyy-MM-dd");
        const res = await fetch(`/api/booked-slots?date=${isoDate}`, {
          signal: controller.signal,
        });

        if (!res.ok) {
          throw new Error("Failed to load booked slots");
        }

        const data: BookedSlotResponse = await res.json();
        setBookedTimes(data.bookedTimes ?? []);
      } catch (error) {
        if (!(error instanceof DOMException && error.name === "AbortError")) {
          console.error(error);
          toast.error("Could not load booked times. Please try again.");
        }
      } finally {
        setIsLoadingSlots(false);
      }
    };

    fetchSlots();
    return () => controller.abort();
  }, [selectedDate]);

  const timeSlotsForSelectedDay = useMemo(() => {
    if (!selectedDate) return [];
    return getTimeSlotsForDate(selectedDate);
  }, [selectedDate]);

  const handleDayClick = (day: Date) => {
    const today = new Date();
    if (isBefore(day, startOfMonth(today))) return;
    if (isBefore(day, today) && !isSameDay(day, today)) return;

    const weekday = day.getDay();
    if (weekday === 0 || weekday === 1) return;

    setSelectedDate(day);
    setSelectedTime(null);
  };

  const handleConfirm = async () => {
    if (!selectedService || !selectedDate || !selectedTime) return;

    const isGuest = authMode === "guest" || !currentUser;
    const name = isGuest
      ? `${guestInfo.firstName} ${guestInfo.lastName}`.trim()
      : currentUser.fullName || currentUser.email;
    const email = isGuest ? guestInfo.email : currentUser.email;

    setIsSubmitting(true);
    try {
      const isoDate = format(selectedDate, "yyyy-MM-dd");

      const supabase = getSupabaseClient();

      const { data: userResult } = await supabase.auth.getUser();

      const { error: insertError } = await supabase.from("appointments").insert({
        customer_name: name,
        customer_email: email,
        service: selectedService.name,
        service_price: selectedService.price,
        appointment_date: isoDate,
        appointment_time: selectedTime,
        status: "confirmed",
        is_guest: isGuest,
        user_id: userResult?.user?.id ?? null,
      });

      if (insertError) {
        console.error(insertError);
        throw new Error(insertError.message);
      }

      try {
        await fetch("/api/send-confirmation", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            customerName: name,
            customerEmail: email,
            serviceName: selectedService.name,
            price: selectedService.price,
            date: isoDate,
            time: selectedTime,
          }),
        });
      } catch (emailError) {
        console.error("Error sending confirmation email", emailError);
      }

      setSuccessState(true);
    } catch (error: unknown) {
      console.error(error);
      const message =
        error instanceof Error ? error.message : "Something went wrong.";
      toast.error(`Could not book appointment: ${message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const canGoNextFromService = !!selectedService;
  const canGoNextFromDateTime =
    !!selectedDate && !!selectedTime && timeSlotsForSelectedDay.length > 0;
  const isGuestValid =
    guestInfo.firstName.trim() &&
    guestInfo.lastName.trim() &&
    guestInfo.email.trim() &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guestInfo.email);

  const handleNext = () => {
    if (step === 1 && canGoNextFromService) setStep(2);
    if (step === 2 && canGoNextFromDateTime) setStep(3);
    if (step === 3 && authMode === "guest" && isGuestValid) setStep(4);
  };

  const handleBack = () => {
    if (step === 1) return;
    setStep((prev) => (prev - 1) as Step);
  };

  if (successState && selectedService && selectedDate && selectedTime) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] text-white section-padding pt-24 pb-20">
        <div className="section-max-width flex flex-col items-center gap-6 text-center">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/10 border border-emerald-500"
          >
            <CheckCircle2 className="h-9 w-9 text-emerald-400" />
          </motion.div>
          <div className="space-y-3">
            <h1 className="font-[var(--font-bebas)] text-4xl tracking-[0.22em]">
              YOU&apos;RE ALL BOOKED
            </h1>
            <p className="text-sm text-[#a0a0a0] max-w-md">
              We&apos;ve locked in your appointment. You&apos;ll receive an
              email confirmation shortly with all the details.
            </p>
          </div>
          <div className="w-full max-w-md rounded-xl border border-[#c9a84c]/60 bg-[#111111] p-5 text-sm text-left space-y-2">
            <div className="flex justify-between">
              <span className="text-[#a0a0a0]">Service</span>
              <span className="font-medium">{selectedService.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#a0a0a0]">Price</span>
              <span className="font-medium text-[#c9a84c]">
                {selectedService.price}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#a0a0a0]">Date</span>
              <span className="font-medium">
                {format(selectedDate, "EEEE, MMMM d, yyyy")}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#a0a0a0]">Time</span>
              <span className="font-medium">
                {formatTimeLabel(selectedTime)}
              </span>
            </div>
          </div>
          <div className="flex gap-4">
            <Link
              href="/"
              className="btn btn-primary text-xs uppercase tracking-[0.24em] px-8"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white section-padding pt-24 pb-20">
      <div className="section-max-width space-y-8">
        {/* Step indicator */}
        <div className="flex flex-col gap-4">
          <p className="text-xs uppercase tracking-[0.24em] text-[#a0a0a0]">
            Book an appointment
          </p>
          <div className="flex items-center justify-between gap-3">
            {steps.map((s, index) => {
              const isCompleted = step > s.id;
              const isCurrent = step === s.id;
              const isFuture = step < s.id;

              return (
                <div
                  key={s.id}
                  className="flex flex-1 items-center gap-2 last:flex-none last:w-auto"
                >
                  <div className="flex items-center gap-2">
                    <div
                      className={`flex h-8 w-8 items-center justify-center rounded-full border text-xs font-semibold ${
                        isCompleted
                          ? "border-[#c9a84c] bg-[#c9a84c] text-black"
                          : isCurrent
                          ? "border-[#c9a84c] text-[#c9a84c]"
                          : "border-[#333333] text-[#555555]"
                      }`}
                    >
                      {isCompleted ? (
                        <CheckCircle2 className="h-4 w-4" />
                      ) : (
                        s.id
                      )}
                    </div>
                    <span className="hidden text-xs uppercase tracking-[0.22em] text-[#a0a0a0] sm:inline">
                      {s.label}
                    </span>
                  </div>
                  {index < steps.length - 1 && (
                    <div
                      className={`h-px flex-1 ${
                        isFuture
                          ? "bg-[#333333]"
                          : "bg-gradient-to-r from-[#c9a84c] to-[#c9a84c]/30"
                      }`}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Steps content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="mt-4 space-y-6"
          >
          {step === 1 && (
            <section className="space-y-4">
              <h1 className="font-[var(--font-bebas)] text-3xl sm:text-4xl tracking-[0.22em]">
                What service are you booking?
              </h1>
              <p className="text-sm text-[#a0a0a0] max-w-xl">
                Select the service that best matches what you&apos;re looking
                for. You can always adjust at the shop if needed.
              </p>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 mt-4">
                {SERVICES.map((service) => {
                  const isSelected = selectedService?.id === service.id;
                  return (
                    <button
                      key={service.id}
                      type="button"
                      onClick={() => setSelectedService(service)}
                      className={`relative flex flex-col items-start gap-2 rounded-xl border px-4 py-4 text-left shadow-[0_14px_35px_rgba(0,0,0,0.7)] transition-all duration-200 ${
                        isSelected
                          ? "border-[#c9a84c] bg-[#111111] shadow-[0_20px_50px_rgba(201,168,76,0.3)]"
                          : "border-[#222222] bg-[#0c0c0c] hover:border-[#c9a84c]/70 hover:-translate-y-0.5"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-black/60 border border-[#c9a84c]/70 text-[#c9a84c]">
                          <Scissors className="h-3.5 w-3.5" />
                        </div>
                        <h2 className="font-[var(--font-bebas)] text-lg tracking-[0.18em]">
                          {service.name}
                        </h2>
                      </div>
                      <p className="text-xs text-[#a0a0a0]">{service.description}</p>
                      <div className="mt-1 flex items-center justify-between w-full text-xs">
                        <span className="font-semibold text-[#c9a84c]">
                          {service.price}
                        </span>
                        <span className="rounded-full bg-white/5 px-3 py-1 text-[10px] uppercase tracking-[0.18em] text-[#a0a0a0]">
                          {service.duration}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {step === 2 && (
            <section className="space-y-5">
              <h2 className="font-[var(--font-bebas)] text-3xl tracking-[0.22em]">
                Choose date &amp; time
              </h2>
              <p className="text-sm text-[#a0a0a0] max-w-xl">
                We&apos;re open Tuesday through Saturday. Sundays and Mondays
                are reserved for rest and resets.
              </p>

              {/* Calendar */}
              <div className="flex flex-col gap-4 rounded-xl border border-[#222222] bg-[#0c0c0c] p-4 shadow-[0_16px_40px_rgba(0,0,0,0.8)]">
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() =>
                      canGoPrevMonth &&
                      setCurrentMonth((prev) => addMonths(prev, -1))
                    }
                    disabled={!canGoPrevMonth}
                    className="text-xs text-[#a0a0a0] disabled:opacity-30"
                  >
                    ◀
                  </button>
                  <div className="text-sm font-semibold">
                    {format(currentMonth, "MMMM yyyy")}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setCurrentMonth((prev) => addMonths(prev, 1))
                    }
                    className="text-xs text-[#a0a0a0]"
                  >
                    ▶
                  </button>
                </div>

                <div className="grid grid-cols-7 gap-1 text-center text-[10px] uppercase tracking-[0.18em] text-[#a0a0a0]">
                  {dayLabels.map((day) => (
                    <div key={day} className="py-1">
                      {day}
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-7 gap-1 text-sm">
                  {daysInMonth.map((day) => {
                    const dayOfMonth = day.getDate();
                    const weekday = day.getDay();
                    const today = new Date();
                    const isPastDay =
                      isBefore(day, today) && !isSameDay(day, today);
                    const isClosedDay = weekday === 0 || weekday === 1;
                    const isDisabled =
                      isPastDay ||
                      isClosedDay ||
                      isBefore(day, startOfMonth(new Date()));
                    const isSelected =
                      selectedDate && isSameDay(day, selectedDate);

                    return (
                      <button
                        key={day.toISOString()}
                        type="button"
                        onClick={() => !isDisabled && handleDayClick(day)}
                        disabled={isDisabled}
                        className={`h-9 w-9 mx-auto flex items-center justify-center rounded-full text-xs ${
                          isSelected
                            ? "bg-[#c9a84c] text-black"
                            : isDisabled
                            ? "text-[#333333] cursor-not-allowed"
                            : isToday(day)
                            ? "border border-[#c9a84c] text-white"
                            : "text-[#dddddd] hover:bg-white/5"
                        }`}
                      >
                        {dayOfMonth}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Time slots */}
              <div className="space-y-3">
                <p className="text-xs uppercase tracking-[0.22em] text-[#a0a0a0]">
                  Available times
                </p>
                {isLoadingSlots ? (
                  <div className="flex items-center gap-2 text-xs text-[#a0a0a0]">
                    <LoadingSpinner size="sm" />
                    Loading available times...
                  </div>
                ) : !selectedDate ? (
                  <p className="text-xs text-[#555555]">
                    Select a date to see available times.
                  </p>
                ) : timeSlotsForSelectedDay.length === 0 ? (
                  <p className="text-xs text-[#a0a0a0]">
                    We&apos;re closed on this day. Please choose another date.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {timeSlotsForSelectedDay.map((time) => {
                      const isBooked = bookedTimes.includes(time);
                      const isSelected = selectedTime === time;
                      return (
                        <button
                          key={time}
                          type="button"
                          onClick={() =>
                            !isBooked && setSelectedTime(time)
                          }
                          disabled={isBooked}
                          className={`px-3 py-1.5 rounded-full text-xs border transition-all ${
                            isBooked
                              ? "border-[#333333] text-[#444444] line-through cursor-not-allowed"
                              : isSelected
                              ? "bg-[#c9a84c] text-black border-[#c9a84c]"
                              : "border-[#333333] text-[#dddddd] hover:border-[#c9a84c]"
                          }`}
                        >
                          {formatTimeLabel(time)}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>
          )}

          {step === 3 && (
            <section className="space-y-5">
              <h2 className="font-[var(--font-bebas)] text-3xl tracking-[0.22em]">
                Your info
              </h2>
              <p className="text-sm text-[#a0a0a0] max-w-xl">
                Book as a guest for a quick checkout or sign in to keep your
                details on file for next time.
              </p>

              {/* Mode toggle */}
              <div className="inline-flex rounded-full border border-[#333333] bg-[#0c0c0c] p-1 text-xs">
                <button
                  type="button"
                  onClick={() => setAuthMode("guest")}
                  className={`px-4 py-1.5 rounded-full uppercase tracking-[0.2em] ${
                    authMode === "guest"
                      ? "bg-white text-black"
                      : "text-[#a0a0a0]"
                  }`}
                >
                  Book as Guest
                </button>
                <button
                  type="button"
                  onClick={() => setAuthMode("account")}
                  className={`px-4 py-1.5 rounded-full uppercase tracking-[0.2em] ${
                    authMode === "account"
                      ? "bg-white text-black"
                      : "text-[#a0a0a0]"
                  }`}
                >
                  Sign In / Create
                </button>
              </div>

              {authMode === "guest" && (
                <div className="mt-4 grid gap-4 max-w-md">
                  <div className="grid gap-2 sm:grid-cols-2">
                    <div className="space-y-1">
                      <label className="text-xs uppercase tracking-[0.2em] text-[#a0a0a0]">
                        First Name
                      </label>
                      <input
                        type="text"
                        className="w-full rounded-lg border border-[#333333] bg-black/40 px-3 py-2 text-sm text-white outline-none focus:border-[#c9a84c]"
                        value={guestInfo.firstName}
                        onChange={(e) =>
                          setGuestInfo((prev) => ({
                            ...prev,
                            firstName: e.target.value,
                          }))
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs uppercase tracking-[0.2em] text-[#a0a0a0]">
                        Last Name
                      </label>
                      <input
                        type="text"
                        className="w-full rounded-lg border border-[#333333] bg-black/40 px-3 py-2 text-sm text-white outline-none focus:border-[#c9a84c]"
                        value={guestInfo.lastName}
                        onChange={(e) =>
                          setGuestInfo((prev) => ({
                            ...prev,
                            lastName: e.target.value,
                          }))
                        }
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs uppercase tracking-[0.2em] text-[#a0a0a0]">
                      Email Address
                    </label>
                    <input
                      type="email"
                      className="w-full rounded-lg border border-[#333333] bg-black/40 px-3 py-2 text-sm text-white outline-none focus:border-[#c9a84c]"
                      value={guestInfo.email}
                      onChange={(e) =>
                        setGuestInfo((prev) => ({
                          ...prev,
                          email: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <p className="text-[11px] text-[#555555]">
                    We&apos;ll only use your email to send booking details and
                    important updates about your appointment.
                  </p>
                </div>
              )}

              {authMode === "account" && (
                <AccountAuthSection
                  accountTab={accountTab}
                  setAccountTab={setAccountTab}
                  currentUser={currentUser}
                  setCurrentUser={setCurrentUser}
                  authLoading={authLoading}
                  setAuthLoading={setAuthLoading}
                />
              )}
            </section>
          )}

          {step === 4 && selectedService && selectedDate && selectedTime && (
            <section className="space-y-5">
              <h2 className="font-[var(--font-bebas)] text-3xl tracking-[0.22em]">
                Confirm your booking
              </h2>
              <p className="text-sm text-[#a0a0a0] max-w-xl">
                Review the details below. Payment is collected in-store – we&apos;ll
                simply reserve your time today.
              </p>

              <div className="w-full max-w-md rounded-xl border border-[#c9a84c]/60 bg-[#111111] p-5 text-sm space-y-2">
                <div className="flex justify-between">
                  <span className="text-[#a0a0a0]">Service</span>
                  <span className="font-medium">{selectedService.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#a0a0a0]">Price</span>
                  <span className="font-medium text-[#c9a84c]">
                    {selectedService.price}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#a0a0a0]">Date</span>
                  <span className="font-medium">
                    {format(selectedDate, "EEEE, MMMM d, yyyy")}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#a0a0a0]">Time</span>
                  <span className="font-medium">
                    {formatTimeLabel(selectedTime)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#a0a0a0]">Name</span>
                  <span className="font-medium">
                    {guestInfo.firstName} {guestInfo.lastName}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#a0a0a0]">Email</span>
                  <span className="font-medium">{guestInfo.email}</span>
                </div>
                <hr className="my-3 border-[#333333]" />
                <p className="text-xs text-[#a0a0a0]">
                  Payment is collected in-store. We accept cash and card.
                </p>
              </div>

              <button
                type="button"
                onClick={handleConfirm}
                disabled={isSubmitting}
                className="btn btn-primary w-full max-w-md text-xs uppercase tracking-[0.24em] justify-center disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <span className="flex items-center gap-2">
                    <LoadingSpinner size="sm" />
                    Confirming...
                  </span>
                ) : (
                  "Confirm Appointment"
                )}
              </button>
            </section>
          )}
          </motion.div>
        </AnimatePresence>

        {/* Navigation buttons */}
        <div className="mt-8 flex items-center justify-between gap-4 max-w-md">
          <button
            type="button"
            onClick={handleBack}
            disabled={step === 1}
            className="btn btn-outline text-xs uppercase tracking-[0.24em] disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Back
          </button>
          {step < 4 && (
            <button
              type="button"
              onClick={handleNext}
              disabled={
                (step === 1 && !canGoNextFromService) ||
                (step === 2 && !canGoNextFromDateTime) ||
                (step === 3 && authMode === "guest" && !isGuestValid)
              }
              className="btn btn-primary text-xs uppercase tracking-[0.24em] disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Next
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

type AccountAuthSectionProps = {
  accountTab: AccountTab;
  setAccountTab: (tab: AccountTab) => void;
  currentUser: { id: string; email: string; fullName?: string | null } | null;
  setCurrentUser: (
    user: { id: string; email: string; fullName?: string | null } | null
  ) => void;
  authLoading: boolean;
  setAuthLoading: (value: boolean) => void;
};

function AccountAuthSection({
  accountTab,
  setAccountTab,
  currentUser,
  setCurrentUser,
  authLoading,
  setAuthLoading,
}: AccountAuthSectionProps) {
  const [signInEmail, setSignInEmail] = useState("");
  const [signInPassword, setSignInPassword] = useState("");

  const [signUpName, setSignUpName] = useState("");
  const [signUpEmail, setSignUpEmail] = useState("");
  const [signUpPassword, setSignUpPassword] = useState("");
  const [signUpConfirm, setSignUpConfirm] = useState("");

  const handleSignIn = async () => {
    if (!signInEmail || !signInPassword) {
      toast.error("Please enter your email and password.");
      return;
    }
    try {
      setAuthLoading(true);
      const supabase = getSupabaseClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: signInEmail,
        password: signInPassword,
      });
      if (error || !data.user) {
        throw new Error(error?.message ?? "Invalid credentials.");
      }
      setCurrentUser({
        id: data.user.id,
        email: data.user.email ?? "",
        fullName: (data.user.user_metadata as { full_name?: string })?.full_name,
      });
      toast.success("Signed in.");
    } catch (error: unknown) {
      console.error(error);
      const message =
        error instanceof Error ? error.message : "Unable to sign in.";
      toast.error(message);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignUp = async () => {
    if (!signUpName || !signUpEmail || !signUpPassword || !signUpConfirm) {
      toast.error("Please fill in all fields.");
      return;
    }
    if (signUpPassword.length < 8) {
      toast.error("Password must be at least 8 characters.");
      return;
    }
    if (signUpPassword !== signUpConfirm) {
      toast.error("Passwords do not match.");
      return;
    }
    try {
      setAuthLoading(true);
      const supabase = getSupabaseClient();
      const { data, error } = await supabase.auth.signUp({
        email: signUpEmail,
        password: signUpPassword,
        options: {
          data: { full_name: signUpName },
        },
      });
      if (error || !data.user) {
        throw new Error(error?.message ?? "Unable to create account.");
      }

      await supabase.from("profiles").upsert({
        id: data.user.id,
        full_name: signUpName,
        email: signUpEmail,
      });

      setCurrentUser({
        id: data.user.id,
        email: data.user.email ?? "",
        fullName: signUpName,
      });
      toast.success("Account created and signed in.");
      setAccountTab("signin");
    } catch (error: unknown) {
      console.error(error);
      const message =
        error instanceof Error ? error.message : "Unable to create account.";
      toast.error(message);
    } finally {
      setAuthLoading(false);
    }
  };

  return (
    <div className="mt-4 space-y-4">
      <div className="inline-flex rounded-full border border-[#333333] bg-[#0c0c0c] p-1 text-xs">
        <button
          type="button"
          onClick={() => setAccountTab("signin")}
          className={`px-4 py-1.5 rounded-full uppercase tracking-[0.2em] ${
            accountTab === "signin" ? "bg-white text-black" : "text-[#a0a0a0]"
          }`}
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={() => setAccountTab("signup")}
          className={`px-4 py-1.5 rounded-full uppercase tracking-[0.2em] ${
            accountTab === "signup" ? "bg-white text-black" : "text-[#a0a0a0]"
          }`}
        >
          Create Account
        </button>
      </div>

      {currentUser ? (
        <div className="flex items-center gap-2 text-xs text-emerald-400">
          <CheckCircle2 className="h-4 w-4" />
          <span>
            Signed in as {currentUser.fullName || currentUser.email}
          </span>
        </div>
      ) : accountTab === "signin" ? (
        <div className="space-y-3 max-w-md">
          <div className="space-y-1">
            <label className="text-xs uppercase tracking-[0.2em] text-[#a0a0a0]">
              Email
            </label>
            <input
              type="email"
              value={signInEmail}
              onChange={(e) => setSignInEmail(e.target.value)}
              className="w-full rounded-lg border border-[#333333] bg-black/40 px-3 py-2 text-sm text-white outline-none focus:border-[#c9a84c]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs uppercase tracking-[0.2em] text-[#a0a0a0]">
              Password
            </label>
            <input
              type="password"
              value={signInPassword}
              onChange={(e) => setSignInPassword(e.target.value)}
              className="w-full rounded-lg border border-[#333333] bg-black/40 px-3 py-2 text-sm text-white outline-none focus:border-[#c9a84c]"
            />
          </div>
          <button
            type="button"
            disabled={authLoading}
            onClick={handleSignIn}
            className="btn btn-primary w-full text-xs uppercase tracking-[0.24em] justify-center disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {authLoading ? (
              <span className="flex items-center gap-2">
                <LoadingSpinner size="sm" />
                Signing In...
              </span>
            ) : (
              "Sign In"
            )}
          </button>
        </div>
      ) : (
        <div className="space-y-3 max-w-md">
          <div className="space-y-1">
            <label className="text-xs uppercase tracking-[0.2em] text-[#a0a0a0]">
              Full Name
            </label>
            <input
              type="text"
              value={signUpName}
              onChange={(e) => setSignUpName(e.target.value)}
              className="w-full rounded-lg border border-[#333333] bg-black/40 px-3 py-2 text-sm text-white outline-none focus:border-[#c9a84c]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs uppercase tracking-[0.2em] text-[#a0a0a0]">
              Email
            </label>
            <input
              type="email"
              value={signUpEmail}
              onChange={(e) => setSignUpEmail(e.target.value)}
              className="w-full rounded-lg border border-[#333333] bg-black/40 px-3 py-2 text-sm text-white outline-none focus:border-[#c9a84c]"
            />
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-xs uppercase tracking-[0.2em] text-[#a0a0a0]">
                Password
              </label>
              <input
                type="password"
                value={signUpPassword}
                onChange={(e) => setSignUpPassword(e.target.value)}
                className="w-full rounded-lg border border-[#333333] bg-black/40 px-3 py-2 text-sm text-white outline-none focus:border-[#c9a84c]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs uppercase tracking-[0.2em] text-[#a0a0a0]">
                Confirm
              </label>
              <input
                type="password"
                value={signUpConfirm}
                onChange={(e) => setSignUpConfirm(e.target.value)}
                className="w-full rounded-lg border border-[#333333] bg-black/40 px-3 py-2 text-sm text-white outline-none focus:border-[#c9a84c]"
              />
            </div>
          </div>
          <button
            type="button"
            disabled={authLoading}
            onClick={handleSignUp}
            className="btn btn-primary w-full text-xs uppercase tracking-[0.24em] justify-center disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {authLoading ? (
              <span className="flex items-center gap-2">
                <LoadingSpinner size="sm" />
                Creating...
              </span>
            ) : (
              "Create Account"
            )}
          </button>
        </div>
      )}
    </div>
  );
}


