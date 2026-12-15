import { NextResponse } from "next/server";
import { getCountriesList } from "@/lib/globalDiscovery";

export async function GET() {
  try {
    const countries = await getCountriesList();
    return NextResponse.json({ countries }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { error: "Unable to load countries list right now." },
      { status: 500 }
    );
  }
}
