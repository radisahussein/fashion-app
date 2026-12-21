import { describe, it, expect, vi } from "vitest"
import { fireEvent, render, screen } from "@testing-library/react"
import { ClosetDemo } from "@/components/welcome/closet-demo"
import { LaundryDemo } from "@/components/welcome/laundry-demo"
import { RequestForm } from "@/components/welcome/request-form"
import { requestAccountAction } from "@/app/actions/account-requests"

vi.mock("@/app/actions/account-requests", () => ({ requestAccountAction: vi.fn() }))
vi.mock("next/image", () => ({ default: (props: { alt: string }) => <span role="img" aria-label={props.alt} /> }))

const tile = (name: string) => screen.getByRole("button", { name })
const rule = (label: string) => screen.getByText(label).closest("li")

// The homepage demos run the app's own rule and laundry code on sample data and save nothing.
describe("the closet demo", () => {
  it("checks the Office smart rules against the tapped pieces", () => {
    render(<ClosetDemo today={null} />)
    expect(screen.getByRole("button", { name: "Log outfit" })).toBeDisabled()

    fireEvent.click(tile("White cotton tee"))
    expect(rule("Includes a bottom")).toHaveTextContent("Not met: Includes a bottom")
    expect(rule("At least 1 accessory")).toHaveTextContent("Not met: At least 1 accessory")

    for (const name of ["Pleated chinos", "Tan penny loafers", "Silver ring"]) fireEvent.click(tile(name))
    expect(rule("Includes a bottom")).toHaveTextContent("Met: Includes a bottom")
    expect(rule("At least 1 accessory")).toHaveTextContent("Met: At least 1 accessory")
  })

  it("adds a today column when the outfit is logged, and only locally", () => {
    render(<ClosetDemo today={null} />)
    fireEvent.click(tile("White cotton tee"))
    fireEvent.click(tile("Silver ring"))
    fireEvent.click(screen.getByRole("button", { name: "Log outfit" }))

    expect(screen.getByRole("status")).toHaveTextContent("Nothing was saved")
    expect(screen.getByLabelText("white, silver")).toBeInTheDocument()
  })
})

describe("the laundry demo", () => {
  it("marks what is still out as missing when the session ends", () => {
    render(<LaundryDemo />)
    expect(screen.getByText("0 of 3 back")).toBeInTheDocument()

    fireEvent.click(screen.getByRole("checkbox", { name: /Black crew tee/ }))
    fireEvent.click(screen.getByRole("checkbox", { name: /Sage linen shirt/ }))
    fireEvent.click(screen.getByRole("button", { name: "End session" }))

    expect(screen.getByText("1 missing")).toBeInTheDocument()
    expect(screen.getByText("Missing")).toBeInTheDocument()
  })
})

describe("the request form", () => {
  it("shows a connection message, keeping what was typed, when the server cannot be reached", async () => {
    vi.mocked(requestAccountAction).mockRejectedValueOnce(new Error("fetch failed"))
    render(<RequestForm />)
    fireEvent.change(screen.getByLabelText("Name"), { target: { value: "Maya" } })
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "maya@example.com" } })
    fireEvent.click(screen.getByRole("button", { name: "Request an account" }))

    expect(await screen.findByText(/Could not reach the server/)).toBeInTheDocument()
    expect(screen.getByLabelText("Name")).toHaveValue("Maya")
  })

  it("keeps what was typed when the server refuses, then thanks the visitor on success", async () => {
    vi.mocked(requestAccountAction).mockResolvedValueOnce({ ok: false, error: "Check the fields.", fields: { email: ["Enter a valid email"] } })
    render(<RequestForm />)
    fireEvent.change(screen.getByLabelText("Name"), { target: { value: "Maya" } })
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "maya@example" } })
    fireEvent.click(screen.getByRole("button", { name: "Request an account" }))

    expect(await screen.findByText("Enter a valid email")).toBeInTheDocument()
    expect(screen.getByLabelText("Name")).toHaveValue("Maya")

    vi.mocked(requestAccountAction).mockResolvedValueOnce({ ok: true })
    fireEvent.click(await screen.findByRole("button", { name: "Request an account" }))
    expect(await screen.findByText("Thank you.")).toBeInTheDocument()
  })
})
