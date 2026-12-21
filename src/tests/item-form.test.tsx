import { describe, it, expect, vi } from "vitest"
import { fireEvent, render, screen } from "@testing-library/react"
import { ClothingItemForm } from "@/components/closet/clothing-item-form"

const push = vi.fn()
vi.mock("next/navigation", () => ({ useRouter: () => ({ push, refresh: vi.fn() }) }))

// What a server action does when the phone loses its connection mid-save: the call rejects.
vi.mock("@/app/actions/clothing", () => ({
  createClothingItemAction: vi.fn().mockRejectedValue(new TypeError("Failed to fetch")),
  updateClothingItemAction: vi.fn(),
}))

describe("ClothingItemForm", () => {
  it("keeps what was typed and says so when the save cannot reach the server", async () => {
    render(<ClothingItemForm />)
    fireEvent.change(screen.getByLabelText("Name"), { target: { value: "Linen overshirt" } })
    fireEvent.click(screen.getByRole("checkbox", { name: "Beige" }))
    fireEvent.click(screen.getByRole("button", { name: "Add item" }))

    expect(await screen.findByRole("alert")).toHaveTextContent("Couldn't save the item. Check your connection, then try again.")
    expect(screen.getByLabelText("Name")).toHaveValue("Linen overshirt")
    expect(push).not.toHaveBeenCalled()
  })
})
