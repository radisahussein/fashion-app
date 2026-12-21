import { describe, it, expect, vi } from "vitest"
import { fireEvent, render, screen } from "@testing-library/react"
import { OutfitLogForm } from "@/components/outfit-log/outfit-log-form"
import { createOutfitLogAction } from "@/app/actions/outfit-logs"
import { closet, TODAY, wornAgainToday as loggedToday } from "./seed-fixture"

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }) }))
vi.mock("@/app/actions/outfit-logs", () => ({ createOutfitLogAction: vi.fn(), updateOutfitLogAction: vi.fn() }))

describe("OutfitLogForm once today is logged", () => {
  it("asks for the day first, offers today's outfit, and sends nothing without a day", async () => {
    render(<OutfitLogForm closetItems={closet} inLaundry={[]} ruleBooks={[]} today={TODAY} todayLogId={loggedToday.id} />)

    const date = screen.getByLabelText("Date")
    expect(date).toHaveValue("")
    expect(date.compareDocumentPosition(screen.getByText("Items worn")) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(screen.getByRole("link", { name: "change today's outfit" })).toHaveAttribute("href", `/outfit-log/${loggedToday.id}/edit`)

    fireEvent.click(screen.getByRole("button", { name: /White cotton tee/ }))
    fireEvent.click(screen.getByRole("button", { name: /^Log outfit/ }))

    expect(await screen.findByText("Date is required")).toBeInTheDocument()
    expect(createOutfitLogAction).not.toHaveBeenCalled()
  })

  it("keeps today's date behind Change while today is free", () => {
    render(<OutfitLogForm closetItems={closet} inLaundry={[]} ruleBooks={[]} today={TODAY} />)

    expect(screen.getByText("Today, Sun 20 Dec")).toBeInTheDocument()
    expect(screen.queryByLabelText("Date")).toBeNull()
  })
})
