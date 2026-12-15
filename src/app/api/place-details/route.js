import { NextResponse } from "next/server";
import { getPlaceFullDetails } from "@/lib/globalDiscovery";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const qid = (searchParams.get("qid") || "").trim();
    const wikiTitle = (searchParams.get("title") || "").trim();
    const lat = Number(searchParams.get("lat"));
    const lon = Number(searchParams.get("lon"));
    const primaryFile = (searchParams.get("file") || "").trim();
    const lang = (searchParams.get("lang") || "en").trim();
    const localCurrencyCode = (searchParams.get("localCurrency") || "USD").trim();
    const homeCurrencyCode = (searchParams.get("homeCurrency") || "USD").trim();
    const category = (searchParams.get("category") || "famous").trim();

    if (!wikiTitle && !qid) {
      return NextResponse.json(
        { error: "Place title or Wikidata QID is required." },
        { status: 400 }
      );
    }

    if (Number.isNaN(lat) || Number.isNaN(lon)) {
      return NextResponse.json(
        { error: "Valid latitude and longitude are required." },
        { status: 400 }
      );
    }

    const details = await getPlaceFullDetails({
      qid,
      wikiTitle,
      lat,
      lon,
      primaryFile,
      lang,
      localCurrencyCode,
      homeCurrencyCode,
      category,
    });

    return NextResponse.json({ details }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { error: "Unable to load detailed place data right now." },
      { status: 502 }
    );
  }
}
