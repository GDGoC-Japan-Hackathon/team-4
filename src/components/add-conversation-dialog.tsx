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

type AddConversationDialogProps = {
    people: Person[];
}

export default function AddConversationDialog({ people }: AddConversationDialogProps) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button className="shrink-0">
          <PlusCircle className="mr-2 h-5 w-5" />
          New Conversation
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle className="font-headline">Record a new conversation</DialogTitle>
          <DialogDescription>
            Fill in the details of your recent chat.
          </DialogDescription>
        </DialogHeader>
        <AddConversationForm people={people} />
      </DialogContent>
    </Dialog>
  )
}
