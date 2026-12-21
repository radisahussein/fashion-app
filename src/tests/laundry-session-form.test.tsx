import { describe, it, expect, vi } from "vitest"
import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { LaundrySessionForm } from "@/components/laundry/laundry-session-form"
import { closet, TODAY } from "./seed-fixture"

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }) }))
vi.mock("@/app/actions/laundry", () => ({
  createLaundrySessionAction: vi.fn().mockResolvedValue({ error: "Pick a pickup date on or after drop-off", field: "end_date" }),
}))

describe("LaundrySessionForm", () => {
  it("takes the person to a pickup date before drop-off, wherever they pressed Start", async () => {
    render(<LaundrySessionForm availableItems={closet} today={TODAY} />)
    fireEvent.change(screen.getByLabelText("Location"), { target: { value: "Corner Laundromat" } })
    fireEvent.change(screen.getByLabelText(/Pickup/), { target: { value: "2026-12-01" } })
    fireEvent.click(screen.getByRole("button", { name: /White cotton tee/ }))
    fireEvent.click(screen.getByRole("button", { name: /^Start session/ }))

    expect(await screen.findByText("Pick a pickup date on or after drop-off")).toBeInTheDocument()
    await waitFor(() => expect(screen.getByLabelText(/Pickup/)).toHaveFocus())
  })
})
