import { notFound } from "next/navigation"
import { Pencil } from "lucide-react"
import { getLookbook } from "@/lib/db/lookbooks"
import { validateLookbookRequirements } from "@/lib/lookbook/requirements"
import { capitalize } from "@/lib/utils"
import { GarmentRow } from "@/components/closet/garment-tile"
import { HeaderLink, PageHeader } from "@/components/layout/page-header"
import { Section } from "@/components/layout/section"
import { CompositePreview } from "@/components/lookbook/composite-preview"
import { RequirementViolations } from "@/components/lookbook/requirement-violations"
import { DeleteButton } from "@/components/ui/delete-button"
import { List, ListRow } from "@/components/ui/list"
import { deleteLookbookAction } from "@/app/actions/lookbooks"

interface Props {
  params: Promise<{ id: string }>
}

export default async function LookbookDetailPage({ params }: Props) {
  const { id } = await params
  const lookbook = await getLookbook(id)
  if (!lookbook) notFound()

  const items = lookbook.items ?? []
  const violations = validateLookbookRequirements(items, lookbook.requirements)
  const { min_accessories, min_colors, required_categories } = lookbook.requirements
  const rules = [
    ["At least this many accessories", min_accessories],
    ["At least this many colors", min_colors],
    ["Required", required_categories?.map(capitalize).join(", ")],
  ].filter((rule): rule is [string, string | number] => rule[1] !== undefined && rule[1] !== "")

  return (
    <main className="mx-auto max-w-list">
      <PageHeader
        title={lookbook.name}
        back={{ href: "/lookbook", label: "Lookbook" }}
        action={
          <HeaderLink href={`/lookbook/${id}/edit`} icon={Pencil}>
            Edit
          </HeaderLink>
        }
      >
        {lookbook.description && <p className="mt-1 text-body text-ink-2">{lookbook.description}</p>}
      </PageHeader>

      <div className="grid gap-6 md:grid-cols-[5fr_7fr] md:items-start">
        <div className="md:sticky md:top-8">
          <CompositePreview lookbookId={id} compositeUrl={lookbook.composite_image_url} hasPhotos={items.some((i) => i.photo_url)} />
        </div>
        <div className="space-y-8">
          <RequirementViolations violations={violations} />
          {rules.length > 0 && (
            <Section title="Rules">
              <List>
                {rules.map(([label, value]) => (
                  <ListRow key={label} title={label} trailing={<span className="text-body text-ink-2 tabular-nums">{value}</span>} />
                ))}
              </List>
            </Section>
          )}
          {items.length > 0 && (
            <Section title="Items">
              <List>
                {items.map((item) => (
                  <GarmentRow key={item.id} item={item} />
                ))}
              </List>
            </Section>
          )}
          <DeleteButton
            id={id}
            action={deleteLookbookAction}
            label="Delete lookbook"
            question="Delete this lookbook?"
            description="The items stay in your closet."
            done="Lookbook deleted"
            redirectTo="/lookbook"
          />
        </div>
      </div>
    </main>
  )
}
