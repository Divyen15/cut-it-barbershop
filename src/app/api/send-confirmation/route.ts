import { NextResponse } from "next/server";
import { Resend } from "resend";

const resendApiKey = process.env.RESEND_API_KEY;
const resend = resendApiKey ? new Resend(resendApiKey) : null;

type RequestBody = {
  customerName: string;
  customerEmail: string;
  serviceName: string;
  price: string;
  date: string;
  time: string;
};

export async function POST(request: Request) {
  try {
    if (!resend) {
      console.warn("RESEND_API_KEY is not configured; skipping email send.");
      return NextResponse.json(
        { ok: false, message: "Email service not configured." },
        { status: 200 }
      );
    }

    const body = (await request.json()) as RequestBody;
    const { customerName, customerEmail, serviceName, price, date, time } = body;

    if (!customerEmail) {
      return NextResponse.json(
        { ok: false, message: "Missing customer email." },
        { status: 400 }
      );
    }

    const formattedDate = date;
    const formattedTime = time;

    await resend.emails.send({
      from: "CUT IT BARBER SHOP <no-reply@your-domain.com>",
      to: customerEmail,
      subject: "Your appointment is confirmed! ✂️",
      html: `
        <div style="background-color:#0a0a0a;padding:24px;font-family:system-ui,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
          <div style="max-width:520px;margin:0 auto;border-radius:16px;overflow:hidden;border:1px solid rgba(201,168,76,0.6);">
            <div style="background-color:#c9a84c;padding:16px 20px;">
              <h1 style="margin:0;font-size:18px;letter-spacing:0.18em;text-transform:uppercase;color:#000;text-align:center;">
                CUT IT BARBER SHOP
              </h1>
            </div>
            <div style="background-color:#111111;color:#ffffff;padding:20px;">
              <p style="font-size:14px;margin:0 0 12px 0;">Hey ${customerName ||
                "there"}!</p>
              <p style="font-size:14px;margin:0 0 16px 0;">
                Your appointment has been booked successfully. Here are your details:
              </p>
              <table style="width:100%;border-collapse:collapse;font-size:13px;margin-bottom:16px;">
                <tbody>
                  <tr>
                    <td style="padding:6px 0;color:#a0a0a0;">Service</td>
                    <td style="padding:6px 0;text-align:right;color:#ffffff;">${serviceName}</td>
                  </tr>
                  <tr>
                    <td style="padding:6px 0;color:#a0a0a0;">Price</td>
                    <td style="padding:6px 0;text-align:right;color:#c9a84c;">${price}</td>
                  </tr>
                  <tr>
                    <td style="padding:6px 0;color:#a0a0a0;">Date</td>
                    <td style="padding:6px 0;text-align:right;color:#ffffff;">${formattedDate}</td>
                  </tr>
                  <tr>
                    <td style="padding:6px 0;color:#a0a0a0;">Time</td>
                    <td style="padding:6px 0;text-align:right;color:#ffffff;">${formattedTime}</td>
                  </tr>
                </tbody>
              </table>
              <div style="font-size:12px;color:#a0a0a0;margin-bottom:14px;">
                <p style="margin:0 0 4px 0;"><strong>Address:</strong> 1612-A 4th Ave, Conway, SC 29526</p>
                <p style="margin:0 0 4px 0;"><strong>Phone:</strong> (843) 446-0720</p>
                <p style="margin:0 0 4px 0;">Payment is collected in-store. We accept cash and card.</p>
              </div>
              <p style="font-size:12px;color:#a0a0a0;margin:0 0 12px 0;">
                Need to cancel? Reply to this email and we&apos;ll take care of it.
              </p>
              <p style="font-size:12px;color:#a0a0a0;margin:0;">
                See you soon — <strong>The CUT IT Team</strong>
              </p>
            </div>
          </div>
        </div>
      `,
    });

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { ok: false, message: "Failed to send confirmation email." },
      { status: 500 }
    );
  }
}

