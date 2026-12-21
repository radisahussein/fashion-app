import { Sidebar } from "@/components/layout/sidebar"
import { TabBar } from "@/components/layout/nav"

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
      <Sidebar />
      <div className="flex min-h-dvh flex-col">
        <div className="flex-1 px-5 pt-4 pb-12 lg:px-8 lg:pt-8">
          {/* Pages cap their own width inside this frame and share its left edge, so titles hold still between pages. */}
          <div className="mx-auto max-w-grid">{children}</div>
        </div>
        <TabBar />
      </div>
    </div>
  )
}
