import { NextResponse } from "next/server";

import { effectiveNairaPerPoint, isPowerWeekActive, POWER_WEEK_MULTIPLIER } from "@/lib/promo";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
      error: userErr,
    } = await supabase.auth.getUser();

    if (userErr || !user) {
      return NextResponse.json({ error: "not_signed_in" }, { status: 401 });
    }

    const rawBase = Number(process.env.CONVERSION_RATE_NAIRA_PER_POINT || 50);
    const baseNairaPerPoint = Number.isFinite(rawBase) && rawBase > 0 ? rawBase : 50;

    const admin = createSupabaseAdminClient();
    const { data: season } = await admin
      .from("seasons")
      .select("power_week_enabled, power_week_ends_at")
      .eq("is_current", true)
      .maybeSingle();

    const powerWeekActive = isPowerWeekActive({
      powerWeekEnabled: Boolean(season?.power_week_enabled),
      powerWeekEndsAt: season?.power_week_ends_at ?? null,
    });
    const nairaPerPoint = effectiveNairaPerPoint(baseNairaPerPoint, powerWeekActive);

    return NextResponse.json({
      bankName: process.env.OPAY_BANK_NAME || "OPay",
      accountName: process.env.OPAY_ACCOUNT_NAME || "Abiodun Victor Iyanuoluwa",
      accountNumber: process.env.OPAY_ACCOUNT_NUMBER || "9159151577",
      nairaPerPoint,
      baseNairaPerPoint,
      pointsPerBaseUnit: powerWeekActive ? POWER_WEEK_MULTIPLIER : 1,
      minAmountNaira: baseNairaPerPoint,
      powerWeekActive,
      powerWeekEndsAt: season?.power_week_ends_at ?? null,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

