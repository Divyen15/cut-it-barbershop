import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getSupabaseServer } from "../../../lib/supabaseServer";
import { endOfWeek, startOfToday } from "date-fns";

export async function GET(request: Request) {
  const cookieStore = await cookies();
  const isAuthed = cookieStore.get("admin_auth")?.value === "1";
  if (!isAuthed) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const date = searchParams.get("date");
  const status = searchParams.get("status");
  const query = searchParams.get("q")?.trim() ?? "";

  const supabase = getSupabaseServer();

  let req = supabase
    .from("appointments")
    .select(
      "id, customer_name, customer_email, service, service_price, appointment_date, appointment_time, status",
      { count: "exact" }
    )
    .order("appointment_date", { ascending: true })
    .order("appointment_time", { ascending: true });

  if (status && status !== "all") {
    req = req.eq("status", status);
  }

  if (date) {
    req = req.eq("appointment_date", date);
  }

  if (query) {
    req = req.or(
      `customer_name.ilike.%${query}%,customer_email.ilike.%${query}%`
    );
  }

  const { data, error } = await req;

  if (error) {
    console.error(error);
    return NextResponse.json(
      { message: "Failed to fetch appointments." },
      { status: 500 }
    );
  }

  const today = startOfToday();
  const thisWeekEnd = endOfWeek(today, { weekStartsOn: 1 });

  const totalToday = data.filter(
    (a) => a.appointment_date === today.toISOString().slice(0, 10)
  ).length;

  const totalThisWeek = data.filter((a) => {
    const dateStr = a.appointment_date as string;
    const d = new Date(dateStr);
    return d >= today && d <= thisWeekEnd;
  }).length;

  const totalAllTime = data.length;

  const totalUpcoming = data.filter(
    (a) => a.status === "confirmed"
  ).length;

  return NextResponse.json(
    {
      appointments: data,
      stats: {
        totalToday,
        totalThisWeek,
        totalAllTime,
        totalUpcoming,
      },
    },
    { status: 200 }
  );
}

export async function POST(request: Request) {
  const cookieStore = await cookies();
  const isAuthed = cookieStore.get("admin_auth")?.value === "1";
  if (!isAuthed) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { id, status } = (await request.json()) as {
    id?: string;
    status?: string;
  };

  if (!id || !status) {
    return NextResponse.json(
      { message: "Missing id or status." },
      { status: 400 }
    );
  }

  const supabase = getSupabaseServer();

  const { error } = await supabase
    .from("appointments")
    .update({ status })
    .eq("id", id);

  if (error) {
    console.error(error);
    return NextResponse.json(
      { message: "Failed to update appointment." },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true }, { status: 200 });
}

