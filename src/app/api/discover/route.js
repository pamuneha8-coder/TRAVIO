import { NextResponse } from "next/server";
import { discoverCountryDestinations } from "@/lib/globalDiscovery";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const countryName = (searchParams.get("country") || "").trim();
    const countryCode = (searchParams.get("code") || "").trim();
    const city = (searchParams.get("city") || "").trim();
    const query = (searchParams.get("q") || "").trim();

    if (!countryName && !countryCode) {
      return NextResponse.json(
        { error: "Country name or ISO code is required." },
        { status: 400 }
      );
    }

    const data = await discoverCountryDestinations({
      countryName: countryName || countryCode,
      countryCode,
      city,
      query,
    });

    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      {
        error: "Unable to fetch destinations for this country at the moment. Please retry.",
      },
      { status: 502 }
    );
  }
}
