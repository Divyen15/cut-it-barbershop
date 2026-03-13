import { NextResponse } from "next/server";
import { getSupabaseServer } from "../../../lib/supabaseServer";
import { Resend } from "resend";
import { addMinutes, format, startOfToday } from "date-fns";

const resendApiKey = process.env.RESEND_API_KEY;
const resend = resendApiKey ? new Resend(resendApiKey) : null;

export async function POST(request: Request) {
  try {
    const authHeader = request.headers.get("authorization");
    const cronSecret = process.env.CRON_SECRET;

    if (!cronSecret) {
      return NextResponse.json(
        { message: "CRON_SECRET is not configured." },
        { status: 500 }
      );
    }

    if (authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const now = new Date();
    const inOneHour = addMinutes(now, 60);
    const today = startOfToday();
    const todayStr = format(today, "yyyy-MM-dd");
    const nowTime = format(now, "HH:mm:ss");
    const oneHourTime = format(inOneHour, "HH:mm:ss");

    const supabase = getSupabaseServer();

    const { data, error } = await supabase
      .from("appointments")
      .select(
        "id, customer_name, customer_email, service, appointment_date, appointment_time, reminder_sent, status"
      )
      .eq("appointment_date", todayStr)
      .eq("status", "confirmed")
      .eq("reminder_sent", false)
      .gte("appointment_time", nowTime)
      .lte("appointment_time", oneHourTime);

    if (error) {
      console.error(error);
      return NextResponse.json(
        { message: "Failed to query appointments." },
        { status: 500 }
      );
    }

    if (!data || data.length === 0) {
      return NextResponse.json({ sent: 0, skipped: 0 }, { status: 200 });
    }

    let sent = 0;
    let skipped = 0;

    for (const appt of data) {
      if (!appt.customer_email || !resend) {
        skipped += 1;
        continue;
      }

      const timeLabel = format(
        new Date(`${appt.appointment_date}T${appt.appointment_time}`),
        "h:mm a"
      );

      try {
        await resend.emails.send({
          from: "CUT IT BARBER SHOP <no-reply@your-domain.com>",
          to: appt.customer_email,
          subject: "⏰ Your haircut is in 1 hour — CUT IT BARBER SHOP",
          html: `
            <div style="background-color:#0a0a0a;padding:24px;font-family:system-ui,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
              <div style="max-width:520px;margin:0 auto;border-radius:16px;overflow:hidden;border:1px solid rgba(201,168,76,0.6);">
                <div style="background-color:#c9a84c;padding:16px 20px;">
                  <h1 style="margin:0;font-size:18px;letter-spacing:0.18em;text-transform:uppercase;color:#000;text-align:center;">
                    CUT IT BARBER SHOP
                  </h1>
                </div>
                <div style="background-color:#111111;color:#ffffff;padding:20px;">
                  <p style="font-size:14px;margin:0 0 12px 0;">Hey ${appt.customer_name ||
                    "there"}!</p>
                  <p style="font-size:14px;margin:0 0 16px 0;">
                    Just a reminder that your ${appt.service} appointment is today at ${timeLabel}.
                  </p>
                  <p style="font-size:13px;margin:0 0 12px 0;">
                    We&apos;re at <strong>1612-A 4th Ave, Conway, SC 29526</strong>.
                  </p>
                  <p style="font-size:13px;margin:0 0 16px 0;">
                    See you soon! — <strong>The CUT IT Team</strong>
                  </p>
                </div>
              </div>
            </div>
          `,
        });

        const supabase = getSupabaseServer();

        await supabase
          .from("appointments")
          .update({ reminder_sent: true })
          .eq("id", appt.id);

        sent += 1;
      } catch (err) {
        console.error("Error sending reminder", err);
        skipped += 1;
      }
    }

    return NextResponse.json({ sent, skipped }, { status: 200 });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { message: "Failed to process reminders." },
      { status: 500 }
    );
  }
}

