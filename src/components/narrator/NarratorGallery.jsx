import React, { useRef } from "react";
import { Image } from "@/components/ui/image";
import { Star, Trash2, Pencil, GripVertical } from "lucide-react";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { cn } from "@/lib/utils";
import { labelCls } from "@/lib/narratorUi";

// Ihre Sammlung — jedes Bild lässt sich am Griff ziehen, zum Gesicht machen,
// gegen ein eigenes austauschen oder mit einem Klick endgültig entfernen.
export default function NarratorGallery({
  gallery,
  face,
  onFace,
  onReorder,
  onRemove,
  onClearFace,
  onReplace,
}) {
  const fileRef = useRef(null);
  const replaceUrl = useRef(null);

  const pickReplace = (url) => {
    replaceUrl.current = url;
    fileRef.current?.click();
  };

  const onFile = async (e) => {
    const file = e.target.files?.[0];
    const url = replaceUrl.current;
    replaceUrl.current = null;
    e.target.value = "";
    if (!file || !url) return;
    onReplace?.(url, file);
  };

  const onDragEnd = (res) => {
    if (!res?.destination || res.destination.index === res.source.index) return;
    const next = [...gallery];
    const [moved] = next.splice(res.source.index, 1);
    next.splice(res.destination.index, 0, moved);
    onReorder?.(next);
  };

  return (
    <div className="mt-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <label className={labelCls}>
          Ihre Sammlung · {gallery.length}
        </label>
        <span className="text-[11px] font-semibold text-muted-foreground">
          ziehen = sortieren · Mülleimer = sofort und endgültig löschen
        </span>
      </div>

      <DragDropContext onDragEnd={onDragEnd}>
        <Droppable droppableId="narrator-gallery" direction="horizontal">
          {(dropProvided) => (
            <div
              ref={dropProvided.innerRef}
              {...dropProvided.droppableProps}
              className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5"
            >
              {gallery.map((url, i) => {
                const isFace = face === url;
                return (
                  <Draggable key={url} draggableId={url} index={i}>
                    {(dragProvided, dragSnapshot) => (
                      <div
                        ref={dragProvided.innerRef}
                        {...dragProvided.draggableProps}
                        {...dragProvided.dragHandleProps}
                        title="Ziehen zum Sortieren"
                        className={cn(
                          "relative group rounded-xl overflow-hidden border-2 aspect-[3/4] bg-elevated touch-none cursor-grab active:cursor-grabbing",
                          dragSnapshot.isDragging ? "border-primary shadow-2xl z-10" : "border-border"
                        )}
                      >
                        <Image src={url} fittingType="fill" className="w-full h-full pointer-events-none" />

                        {isFace && (
                          <span className="absolute top-0 left-0 right-0 text-center text-[10px] font-bold bg-primary text-primary-foreground py-0.5">
                            Gesicht
                          </span>
                        )}

                        {/* Griff oben links — immer sichtbar, damit klar ist: hier zieht man. */}
                        <span className="absolute top-1.5 left-1.5 w-6 h-6 rounded-md bg-black/60 text-white flex items-center justify-center">
                          <GripVertical className="w-3.5 h-3.5" />
                        </span>

                        {/* Platz in der Sammlung — damit die Reihenfolge sichtbar ist. */}
                        <span className="absolute bottom-1.5 left-1.5 min-w-6 h-6 px-1.5 rounded-full bg-black/60 text-white text-[11px] font-bold flex items-center justify-center">
                          {i + 1}
                        </span>

                        {/* Ein Klick — und es ist weg. Kein Nachfragen mehr. */}
                        <button
                          onClick={(e) => { e.stopPropagation(); onRemove?.(url); }}
                          title="Endgültig löschen"
                          className="absolute top-1.5 right-1.5 w-7 h-7 rounded-full bg-destructive text-white flex items-center justify-center shadow-md hover:scale-110 transition-transform"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>

                        {/* Gesicht wählen + austauschen. */}
                        <div className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-1.5 p-2 bg-gradient-to-t from-black/85 to-transparent opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                          <button
                            onClick={(e) => { e.stopPropagation(); onFace?.(url); }}
                            title="Als ihr Gesicht"
                            className={cn(
                              "w-8 h-8 rounded-full flex items-center justify-center",
                              isFace ? "bg-primary text-primary-foreground" : "bg-white/90 text-black"
                            )}
                          >
                            <Star className="w-4 h-4" />
                          </button>
                          <button
                            onClick={(e) => { e.stopPropagation(); pickReplace(url); }}
                            title="Gegen ein eigenes Bild austauschen"
                            className="w-8 h-8 rounded-full bg-white/90 text-black flex items-center justify-center"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                        </div>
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

      {face && onClearFace && (
        <button
          onClick={onClearFace}
          className="mt-2 text-[12px] font-bold text-muted-foreground hover:text-destructive transition-colors"
        >
          Gesichtsbild entfernen
        </button>
      )}

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        onChange={onFile}
        className="hidden"
      />
    </div>
  );
}