import React from "react";
import { GripVertical, Trash2, Film, Copy, Maximize2 } from "lucide-react";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { cn } from "@/lib/utils";
import { Image } from "@/components/ui/image";

// Das Raster: jedes Bild und Video lässt sich am Griff ziehen, mit einem Klick
// endgültig löschen. Was mehrfach vorkommt, ist als gleich markiert.
export default function GalerieGrid({ items, onDelete, onMove, duplicates, onOpen }) {
  const onDragEnd = (res) => {
    if (!res?.destination || res.destination.index === res.source.index) return;
    onMove?.(res.draggableId, res.destination.index);
  };

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <Droppable droppableId="meine-galerie" direction="horizontal">
        {(dropProvided) => (
          <div
            ref={dropProvided.innerRef}
            {...dropProvided.droppableProps}
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-2.5"
          >
            {items.map((item, i) => {
              const video = item.mediaType === "VIDEO";
              const same = duplicates?.has(item.name) || duplicates?.has(item.url);
              return (
                <Draggable key={item.id} draggableId={item.id} index={i}>
                  {(dragProvided, dragSnapshot) => (
                    <div
                      ref={dragProvided.innerRef}
                      {...dragProvided.draggableProps}
                      {...dragProvided.dragHandleProps}
                      onClick={() => onOpen?.(i)}
                      title="Klick = Großansicht · Ziehen = sortieren"
                      className={cn(
                        "group relative aspect-[3/4] rounded-xl overflow-hidden bg-elevated border-2 touch-none cursor-grab active:cursor-grabbing",
                        dragSnapshot.isDragging ? "border-primary shadow-2xl z-10" : "border-border"
                      )}
                    >
                      {video ? (
                        <video src={item.url} className="w-full h-full object-cover pointer-events-none" muted playsInline />
                      ) : (
                        <Image src={item.url} fittingType="fill" className="w-full h-full pointer-events-none" />
                      )}

                      <span className="absolute top-1.5 left-1.5 w-6 h-6 rounded-md bg-black/60 text-white flex items-center justify-center">
                        <GripVertical className="w-3.5 h-3.5" />
                      </span>

                      {video && (
                        <span className="absolute bottom-9 right-1.5 w-6 h-6 rounded-full bg-black/70 text-white flex items-center justify-center">
                          <Film className="w-3.5 h-3.5" />
                        </span>
                      )}

                      {same && (
                        <span className="absolute top-1.5 left-9 h-6 px-1.5 rounded-md bg-amber-500/90 text-black text-[10px] font-bold flex items-center gap-1">
                          <Copy className="w-3 h-3" /> gleich
                        </span>
                      )}

                      <span className="absolute bottom-1.5 left-1.5 min-w-6 h-6 px-1.5 rounded-full bg-black/60 text-white text-[11px] font-bold flex items-center justify-center">
                        {i + 1}
                      </span>

                      {/* Immer sichtbar: hier geht es in die Großansicht. */}
                      <span className="absolute bottom-1.5 right-1.5 w-6 h-6 rounded-full bg-black/60 text-white flex items-center justify-center">
                        <Maximize2 className="w-3 h-3" />
                      </span>

                      <button
                        onClick={(e) => { e.stopPropagation(); onDelete?.(item); }}
                        title="Endgültig löschen"
                        className="absolute top-1.5 right-1.5 w-7 h-7 rounded-full bg-destructive text-white flex items-center justify-center shadow-md hover:scale-110 transition-transform"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </Draggable>
              );
            })}
            {dropProvided.placeholder}
          </div>
        )}
      </Droppable>
    </DragDropContext>
  );
}