import { NextResponse } from "next/server";
import { generateSampleItinerary } from "@/lib/itineraryGenerator";

/**
 * POST /api/itinerary
 * Validates trip planning inputs on the server and generates a structured itinerary.
 * Architecture note: Real AI providers (e.g., Gemini or OpenAI) can be plugged into
 * `generateWithServerAI` below using server-only environment variables so no API
 * keys are ever exposed to client bundles.
 */
async function generateWithServerAI(payload) {
  // Placeholder hook for future server-side LLM integration.
  // Keep keys strictly in server env vars (never NEXT_PUBLIC_*).
  const hasServerAiKey = Boolean(
    process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY
  );

  if (!hasServerAiKey) {
    return null;
  }

  // When an external AI provider is configured in future, call it here with
  // strict JSON schema validation and return `{ ...itinerary, generatorMode: "ai" }`.
  return null;
}

export async function POST(request) {
  try {
    const body = await request.json();

    const destination = String(body?.destination || "").trim();
    const startingLocation = String(body?.startingLocation || "").trim();
    const departureDate = String(body?.departureDate || "").trim();
    const returnDate = String(body?.returnDate || "").trim();
    const travelers = Number(body?.travelers);
    const budgetTier = String(body?.budgetTier || "moderate");
    const preferences = Array.isArray(body?.preferences) ? body.preferences : [];

    const errors = {};

    if (destination.length < 2) {
      errors.destination = "Please enter a destination (at least 2 characters).";
    }
    if (startingLocation.length < 2) {
      errors.startingLocation = "Please enter your starting city or airport.";
    }
    if (!departureDate) {
      errors.departureDate = "Please select a departure date.";
    }
    if (!returnDate) {
      errors.returnDate = "Please select a return date.";
    }
    if (departureDate && returnDate && new Date(returnDate) < new Date(departureDate)) {
      errors.returnDate = "Return date must be on or after the departure date.";
    }
    if (!Number.isInteger(travelers) || travelers < 1 || travelers > 20) {
      errors.travelers = "Number of travelers must be between 1 and 20.";
    }
    if (preferences.length === 0) {
      errors.preferences = "Select at least one travel preference.";
    }

    if (Object.keys(errors).length > 0) {
      return NextResponse.json(
        { error: "Validation failed", fieldErrors: errors },
        { status: 400 }
      );
    }

    const normalizedPayload = {
      destination,
      startingLocation,
      departureDate,
      returnDate,
      travelers,
      budgetTier,
      preferences,
    };

    const aiResult = await generateWithServerAI(normalizedPayload);
    const itinerary = aiResult || generateSampleItinerary(normalizedPayload);

    return NextResponse.json({ itinerary }, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Unable to process itinerary request. Please check your inputs." },
      { status: 400 }
    );
  }
}
