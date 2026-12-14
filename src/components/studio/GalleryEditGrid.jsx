import React from "react";
import moment from "moment";
import { Lock, GripVertical, Trash2 } from "lucide-react";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { cn } from "@/lib/utils";
import { Image } from "@/components/ui/image";

// Bearbeitbare Galerie: jedes Bild lässt sich am Griff ziehen, anklicken zum
// Vergrößern oder endgültig löschen. Die Reihenfolge bleibt erhalten.
export default function GalleryEditGrid({ items, onOpen, onDelete, onMove }) {
  const onDragEnd = (res) => {
    if (!res?.destination || res.destination.index === res.source.index) return;
    const target = items[res.destination.index];
    if (target) onMove?.(res.draggableId, target.id);
  };

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <Droppable droppableId="studio-gallery" direction="horizontal">
        {(dropProvided) => (
          <div
            ref={dropProvided.innerRef}
            {...dropProvided.droppableProps}
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3"
          >
            {items.map((img, i) => (
              <Draggable key={img.id} draggableId={img.id} index={i}>
                {(dragProvided, dragSnapshot) => (
                  <div
                    ref={dragProvided.innerRef}
                    {...dragProvided.draggableProps}
                    {...dragProvided.dragHandleProps}
                    onClick={() => onOpen?.(img)}
                    className={cn(
                      "group relative aspect-square rounded-xl overflow-hidden bg-elevated border-2 touch-none cursor-pointer",
                      dragSnapshot.isDragging ? "border-primary shadow-2xl z-10" : "border-border"
                    )}
                  >
                    <Image
                      src={img.url}
                      fittingType="fill"
                      className="w-full h-full pointer-events-none"
                    />

                    {img.locked && (
                      <span className="absolute top-2 left-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-background/85 text-[10px] text-foreground">
                        <Lock className="w-3 h-3" /> {img.price ? `${img.price} €` : "gesperrt"}
                      </span>
                    )}

                    {/* Griff: hier zieht man das Bild an seinen Platz. */}
                    <span className="absolute top-1.5 left-1.5 w-6 h-6 rounded-md bg-black/55 text-white flex items-center justify-center opacity-60 group-hover:opacity-100 transition-opacity">
                      <GripVertical className="w-3.5 h-3.5" />
                    </span>

                    {/* Löschen ist immer sichtbar — Platzhalter gehen sofort weg. */}
                    <button
                      onClick={(e) => { e.stopPropagation(); onDelete?.(img); }}
                      title="Endgültig löschen"
                      className="absolute top-1.5 right-1.5 w-7 h-7 rounded-full bg-destructive text-white flex items-center justify-center shadow-md hover:scale-110 transition-transform"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>

                    <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-background/90 to-transparent px-2 pt-6 pb-2 text-left">
                      <span className="block text-[11px] font-medium text-foreground truncate">{img.creatorName}</span>
                      <span className="block text-[10px] text-muted-foreground truncate">
                        {moment(img.createdAt).format("DD.MM.YY HH:mm")}
                      </span>
                    </span>
                  </div>
                )}
              </Draggable>
            ))}
            {dropProvided.placeholder}
          </div>
        )}
      </Droppable>
    </DragDropContext>
  );
}