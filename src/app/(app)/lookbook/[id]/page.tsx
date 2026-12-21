import { notFound } from "next/navigation"
import { Pencil } from "lucide-react"
import { getLookbook } from "@/lib/db/lookbooks"
import { checkRules } from "@/lib/lookbook/requirements"
import { GarmentRow } from "@/components/closet/garment-tile"
import { HeaderLink, PageHeader } from "@/components/layout/page-header"
import { Section } from "@/components/layout/section"
import { RuleList } from "@/components/lookbook/rule-list"
import { SavePicture } from "@/components/lookbook/save-picture"
import { OutfitFlatLay } from "@/components/outfit-log/outfit-flat-lay"
import { DeleteButton } from "@/components/ui/delete-button"
import { List } from "@/components/ui/list"
import { deleteLookbookAction } from "@/app/actions/lookbooks"

interface Props {
  params: Promise<{ id: string }>
}

export default async function LookbookDetailPage({ params }: Props) {
  const { id } = await params
  const lookbook = await getLookbook(id)
  if (!lookbook) notFound()

  const items = lookbook.items ?? []
  const rules = checkRules(items, lookbook.requirements)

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
        <div className="space-y-3 md:sticky md:top-8">
          <OutfitFlatLay items={items} label={`${lookbook.name}, laid out`} sizes="(min-width: 768px) 300px, 100vw" />
          {items.some((i) => i.photo_url) && <SavePicture lookbookId={id} savedUrl={lookbook.composite_image_url} />}
        </div>
        <div className="space-y-8">
          {rules.length > 0 && (
            <Section title="Rules">
              <RuleList rules={rules} />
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
