"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import RichTextEditor from "@/components/ui/rich-text-editor"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import ImageUpload from "@/components/ui/image-upload"
import type { PressReleaseFormData } from "@/types/press-release"
import { ArrowLeft, CheckCircle2, Clock, CreditCard } from "lucide-react"
import Link from "next/link"
import Header from "@/components/layout/header"
import Footer from "@/components/layout/footer"
import { getRecaptchaToken } from "@/lib/recaptcha-client"

const categories = [
  "Business",
  "Technology",
  "Health & Wellness",
  "Education",
  "Finance",
  "Real Estate",
  "Entertainment",
  "Sports",
  "Environment",
  "Politics",
  "Beauty",
  "Home & Lifestyle",
  "Science & Research",
  "Travel & Tourism",
  "Food & Beverage",
  "Automotive",
  "Legal",
  "Non-Profit & Charity",
  "Energy",
  "Retail & E-commerce",
  "Other",
]

export default function SubmitPressReleasePage() {
  const [isLoading, setIsLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [paymentReceived, setPaymentReceived] = useState(false)
  const [error, setError] = useState("")
  const [redirecting, setRedirecting] = useState(false)
  // Set when a submission is saved but no credit was found for its email:
  // we ask whether they already paid with another email before Stripe.
  const [pendingPayment, setPendingPayment] = useState<{
    pressReleaseId: string
    paymentUrl: string
    checkedEmail: string
  } | null>(null)
  const [otherEmail, setOtherEmail] = useState("")
  const [applyingCredit, setApplyingCredit] = useState(false)
  const [applyError, setApplyError] = useState("")

  const [formData, setFormData] = useState<PressReleaseFormData>({
    title: "",
    subtitle: "",
    content: "",
    category: "",
    author: "",
    company: "",
    contactEmail: "",
    contactPhone: "",
    purchaseEmail: "",
    featured: false,
    imageUrl: "",
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setSuccess(false)
    setIsLoading(true)

    try {
      const recaptchaToken = await getRecaptchaToken("submit_press_release")
      const response = await fetch("/api/press-release/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, recaptchaToken }),
      })

      const result = await response.json().catch(() => ({}))

      if (!response.ok || !result?.success) {
        throw new Error(result?.error || "Submission failed")
      }

      // No credit found: the draft is saved. Before sending them to Stripe,
      // ask whether they already paid with a different email.
      if (!result.payment_received && result.payment_url) {
        setPendingPayment({
          pressReleaseId: result.id,
          paymentUrl: result.payment_url,
          checkedEmail: (formData.purchaseEmail || formData.contactEmail).trim(),
        })
        setIsLoading(false)
        resetForm()
        return
      }

      setPaymentReceived(Boolean(result.payment_received))
      setSuccess(true)
      setIsLoading(false)
      resetForm()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to submit press release. Please try again."
      )
      console.error("Error submitting press release:", err)
      setIsLoading(false)
    }
  }

  const handleApplyCredit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!pendingPayment) return
    setApplyError("")
    setApplyingCredit(true)

    try {
      const recaptchaToken = await getRecaptchaToken("apply_credit")
      const response = await fetch("/api/press-release/apply-credit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pressReleaseId: pendingPayment.pressReleaseId,
          email: otherEmail,
          recaptchaToken,
        }),
      })
      const result = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(result?.error || "Could not apply your credit.")
      }

      if (result.paid) {
        setPendingPayment(null)
        setPaymentReceived(true)
        setSuccess(true)
        return
      }

      setApplyError(
        `We couldn't find an unused credit for ${otherEmail.trim()}. Check the email you used at Stripe checkout, or use Continue to payment above.`
      )
    } catch (err) {
      setApplyError(
        err instanceof Error ? err.message : "Could not apply your credit."
      )
    } finally {
      setApplyingCredit(false)
    }
  }

  const goToCheckout = () => {
    if (!pendingPayment) return
    setRedirecting(true)
    window.location.href = pendingPayment.paymentUrl
  }

  function resetForm() {
    setFormData({
      title: "",
      subtitle: "",
      content: "",
      category: "",
      author: "",
      company: "",
      contactEmail: "",
      contactPhone: "",
      purchaseEmail: "",
      featured: false,
      imageUrl: "",
    })
  }

  const handleChange = (field: keyof PressReleaseFormData, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  if (pendingPayment) {
    return (
      <div className="min-h-screen bg-background">
        <Header
          showNavigation={false}
          customContent={
            <Link href="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
              <ArrowLeft className="h-4 w-4" />
              Back to Home
            </Link>
          }
        />

        <main className="container mx-auto px-4 py-16">
          <div className="max-w-xl mx-auto">
            <div className="text-center mb-8">
              <div className="h-16 w-16 rounded-full bg-blue-100 flex items-center justify-center mx-auto mb-6">
                <CreditCard className="h-8 w-8 text-blue-600" />
              </div>
              <h1 className="text-3xl font-bold text-foreground mb-3">
                One last step: payment
              </h1>
              <p className="text-muted-foreground">
                Your press release has been saved. We couldn&apos;t find a
                paid credit for{" "}
                <strong className="text-foreground">
                  {pendingPayment.checkedEmail}
                </strong>
                .
              </p>
            </div>

            <Card className="mb-4">
              <CardHeader>
                <CardTitle className="text-lg">Haven&apos;t paid yet?</CardTitle>
                <CardDescription>
                  Pay $39 through secure Stripe checkout. Your release goes
                  to our editorial team as soon as payment is complete.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  className="w-full"
                  onClick={goToCheckout}
                  disabled={redirecting || applyingCredit}
                >
                  {redirecting ? "Redirecting to payment..." : "Continue to payment — $39"}
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">
                  Already paid with a different email?
                </CardTitle>
                <CardDescription>
                  Enter the email you used at Stripe checkout and we&apos;ll
                  apply your credit to this release. You won&apos;t be
                  charged again.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleApplyCredit} className="space-y-3">
                  <Label htmlFor="otherEmail" className="sr-only">
                    Email used at checkout
                  </Label>
                  <Input
                    id="otherEmail"
                    type="email"
                    placeholder="email used at Stripe checkout"
                    value={otherEmail}
                    onChange={(e) => setOtherEmail(e.target.value)}
                    required
                    disabled={applyingCredit || redirecting}
                  />
                  {applyError && (
                    <p className="text-sm text-red-700">{applyError}</p>
                  )}
                  <Button
                    type="submit"
                    variant="outline"
                    className="w-full"
                    disabled={applyingCredit || redirecting || !otherEmail.trim()}
                  >
                    {applyingCredit ? "Checking..." : "Apply my credit"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </main>

        <Footer />
      </div>
    )
  }

  if (success) {
    return (
      <div className="min-h-screen bg-background">
        <Header 
          showNavigation={false} 
          customContent={
            <Link href="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
              <ArrowLeft className="h-4 w-4" />
              Back to Home
            </Link>
          } 
        />

        <main className="container mx-auto px-4 py-16">
          <div className="max-w-2xl mx-auto text-center">
            <div className="h-16 w-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="h-8 w-8 text-green-600" />
            </div>
            <h1 className="text-3xl font-bold text-foreground mb-4">Submission Received!</h1>
            <p className="text-lg text-muted-foreground mb-6">
              Thank you for submitting your press release. It has been received and is now pending review by our editorial team.
            </p>
            {paymentReceived ? (
              <div className="bg-green-50 border border-green-200 rounded-lg p-6 mb-6 text-left">
                <p className="text-sm text-green-900 font-semibold mb-1">
                  Payment applied — 1 credit used
                </p>
                <p className="text-sm text-green-800">
                  We matched your email to a paid credit balance. Your release
                  will be prioritised by our editorial team.
                </p>
              </div>
            ) : (
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-6 mb-6 text-left">
                <p className="text-sm text-amber-900 font-semibold mb-1">
                  No matching paid credit found
                </p>
                <p className="text-sm text-amber-800">
                  We couldn't find a paid credit linked to{" "}
                  <strong>this email</strong>. Your release has still been saved
                  as a draft and will be reviewed. To guarantee publication,{" "}
                  <Link href="/pricing" className="underline font-medium">
                    purchase a credit on our pricing page
                  </Link>{" "}
                  using the same email you submitted with.
                </p>
              </div>
            )}
            <div className="bg-muted/50 rounded-lg p-6 mb-8">
              <div className="flex items-center gap-2 justify-center mb-2">
                <Clock className="h-5 w-5 text-primary" />
                <span className="font-semibold text-foreground">What happens next?</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Our team will review your submission within 24-48 hours. If approved, your press release will be published on News Today and you'll receive an email with the live URL.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild>
                <Link href="/submit">Submit Another Release</Link>
              </Button>
              <Button variant="outline" asChild>
                <Link href="/">Return to Home</Link>
              </Button>
            </div>
          </div>
        </main>
        
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Header 
        showNavigation={false} 
        customContent={
          <div className="flex items-center gap-3">
            <Link href="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
              <ArrowLeft className="h-4 w-4" />
              Back to Home
            </Link>
            <Badge variant="secondary">Public Submission</Badge>
          </div>
        } 
      />

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2">Submit Your Press Release</h1>
            <p className="text-muted-foreground">
              Publish your announcement on News Today for $39 per release.
              Fill in the form below, pay securely through Stripe, and our
              editorial team will take it from there.
            </p>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-5 mb-4">
            <h2 className="font-semibold text-blue-900 mb-3">How it works</h2>
            <ol className="space-y-3 text-sm text-blue-900">
              {[
                {
                  title: "Fill in your press release",
                  body: "Add your title, content, category and contact details. Use an email you check — we'll send your live link there.",
                },
                {
                  title: "Submit and pay $39",
                  body: "After you click Submit, continue to secure Stripe checkout. Your release is saved as soon as you submit. Already paid with another email? You can apply that credit instead.",
                },
                {
                  title: "Editorial review",
                  body: "Our team reviews every paid release, usually within 24–48 hours.",
                },
                {
                  title: "Get your live link",
                  body: "Once approved, your release is published and we email you the live URL.",
                },
              ].map((step, i) => (
                <li key={step.title} className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-600 text-xs font-semibold text-white">
                    {i + 1}
                  </span>
                  <div>
                    <p className="font-medium">{step.title}</p>
                    <p className="text-blue-800">{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-8">
            <p className="text-sm text-amber-900">
              <strong>Already bought a credit or a 10-release bundle?</strong>{" "}
              You won't be charged again. If you paid with the same email as
              your Contact Email, your credit is used automatically. If you
              paid with a different email, enter it in the{" "}
              <strong>Purchase Email</strong> field below. Need several
              releases?{" "}
              <Link href="/pricing" className="underline font-medium">
                See bundle pricing
              </Link>
              .
            </p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Press Release Details</CardTitle>
              <CardDescription>Please provide complete and accurate information for your press release</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="title">
                    Title <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="title"
                    placeholder="Enter press release title"
                    value={formData.title}
                    onChange={(e) => handleChange("title", e.target.value)}
                    required
                    disabled={isLoading}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="subtitle">Subtitle</Label>
                  <Input
                    id="subtitle"
                    placeholder="Enter subtitle (optional)"
                    value={formData.subtitle}
                    onChange={(e) => handleChange("subtitle", e.target.value)}
                    disabled={isLoading}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="category">
                    Category <span className="text-destructive">*</span>
                  </Label>
                  <Select value={formData.category} onValueChange={(value) => handleChange("category", value)} required>
                    <SelectTrigger id="category" disabled={isLoading}>
                      <SelectValue placeholder="Select a category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((cat) => (
                        <SelectItem key={cat} value={cat}>
                          {cat}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="content">
                    Content <span className="text-destructive">*</span>
                  </Label>
                  <RichTextEditor
                    value={formData.content}
                    onChange={(value) => handleChange("content", value)}
                    placeholder="Enter the full press release content"
                    disabled={isLoading}
                    className="min-h-[300px]"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="author">
                      Author <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="author"
                      placeholder="Author name"
                      value={formData.author}
                      onChange={(e) => handleChange("author", e.target.value)}
                      required
                      disabled={isLoading}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="company">
                      Company <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="company"
                      placeholder="Company name"
                      value={formData.company}
                      onChange={(e) => handleChange("company", e.target.value)}
                      required
                      disabled={isLoading}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="contactEmail">
                      Contact Email <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="contactEmail"
                      type="email"
                      placeholder="contact@company.com"
                      value={formData.contactEmail}
                      onChange={(e) => handleChange("contactEmail", e.target.value)}
                      required
                      disabled={isLoading}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="contactPhone">Contact Phone</Label>
                    <Input
                      id="contactPhone"
                      type="tel"
                      placeholder="+61 XXX XXX XXX"
                      value={formData.contactPhone}
                      onChange={(e) => handleChange("contactPhone", e.target.value)}
                      disabled={isLoading}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="purchaseEmail">Purchase Email</Label>
                  <Input
                    id="purchaseEmail"
                    type="email"
                    placeholder="email used at Stripe checkout"
                    value={formData.purchaseEmail}
                    onChange={(e) => handleChange("purchaseEmail", e.target.value)}
                    disabled={isLoading}
                  />
                  <p className="text-xs text-muted-foreground">
                    Optional. Only if you already bought a credit with a different email.
                  </p>
                </div>

                <ImageUpload
                  value={formData.imageUrl}
                  onChange={(url) => handleChange("imageUrl", url || "")}
                  disabled={isLoading}
                  label="Press Release Image"
                />

                {error && (
                  <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-sm text-red-800 font-medium">{error}</p>
                  </div>
                )}

                <p className="text-xs text-muted-foreground text-center">
                  If we can&apos;t find a credit for your email, you&apos;ll be
                  asked to pay $39 or apply a credit from another email.
                </p>

                <Button type="submit" className="w-full" disabled={isLoading}>
                  {redirecting
                    ? "Redirecting to payment..."
                    : isLoading
                      ? "Submitting..."
                      : "Submit for Review"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </main>
      
      <Footer />
    </div>
  )
}
