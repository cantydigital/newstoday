import { NextRequest, NextResponse } from "next/server"
import { applyCreditToPressRelease } from "@/lib/credits"
import { verifyRecaptcha } from "@/lib/recaptcha"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/**
 * Apply an existing credit to a press release that was just submitted without
 * one. Called from the submit form's "Already paid with another email?" step,
 * so a buyer who paid on /pricing with a different email isn't charged twice.
 */
export async function POST(req: NextRequest) {
  let body: { pressReleaseId?: string; email?: string; recaptchaToken?: string }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 })
  }

  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || undefined
  const captcha = await verifyRecaptcha(body.recaptchaToken, "apply_credit", ip)
  if (!captcha.success) {
    return NextResponse.json(
      { error: "Captcha verification failed. Please try again." },
      { status: 400 }
    )
  }

  const email = body.email?.trim()
  if (!body.pressReleaseId || !email || !EMAIL_RE.test(email)) {
    return NextResponse.json(
      { error: "Please enter a valid email address." },
      { status: 400 }
    )
  }

  try {
    const result = await applyCreditToPressRelease({
      pressReleaseId: body.pressReleaseId,
      email,
    })

    if (result === "not_found") {
      return NextResponse.json(
        { error: "We couldn't find your submission. Please submit again." },
        { status: 404 }
      )
    }

    return NextResponse.json({
      paid: result === "applied" || result === "already_paid",
      result,
    })
  } catch (err) {
    console.error("[press-release/apply-credit] failed", err)
    return NextResponse.json(
      { error: "Something went wrong applying your credit. Please try again." },
      { status: 500 }
    )
  }
}
