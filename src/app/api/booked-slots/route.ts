import { NextResponse } from "next/server";
import { getSupabaseServer } from "../../../lib/supabaseServer";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const date = searchParams.get("date");

  if (!date) {
    return NextResponse.json(
      { message: "Missing date parameter." },
      { status: 400 }
    );
  }

  const supabase = getSupabaseServer();

  const { data, error } = await supabase
    .from("appointments")
    .select("appointment_time,status")
    .eq("appointment_date", date)
    .neq("status", "cancelled");

  if (error) {
    console.error(error);
    return NextResponse.json(
      { message: "Failed to fetch booked slots." },
      { status: 500 }
    );
  }

  const bookedTimes = (data ?? [])
    .map((row) => row.appointment_time as string)
    .filter(Boolean);

  return NextResponse.json({ bookedTimes }, { status: 200 });
}

