import { board } from "@/lib/mock/kanban";
import { KanbanColumn } from "./kanban-column";

export function KanbanBoard() {
  return (
    <div className="flex gap-4 overflow-x-auto pb-2 lg:grid lg:grid-cols-4 lg:overflow-visible">
      {board.map((column) => (
        <KanbanColumn key={column.key} column={column} />
      ))}
    </div>
  );
}
