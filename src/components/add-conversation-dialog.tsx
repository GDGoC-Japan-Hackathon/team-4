import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { PlusCircle } from "lucide-react"
import AddConversationForm from "./add-conversation-form"
import type { Person } from "@/lib/types"
import { getTranslations } from "next-intl/server"

type AddConversationDialogProps = {
  people: Person[];
}

export default async function AddConversationDialog({ people }: AddConversationDialogProps) {
  const t = await getTranslations();
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button className="shrink-0">
          <PlusCircle className="mr-2 h-5 w-5" />
          {t('dashboard.newConversation')}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle className="font-headline">{t('conversation.addTitle')}</DialogTitle>
          <DialogDescription>{t('conversation.addDesc')}</DialogDescription>
        </DialogHeader>
        <AddConversationForm people={people} />
      </DialogContent>
    </Dialog>
  )
}
