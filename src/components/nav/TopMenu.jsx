import React, { useEffect, useState } from "react";
import NavGroup from "@/components/nav/NavGroup";
import NavSpalten from "@/components/nav/NavSpalten";
import NavEtagen from "@/components/nav/NavEtagen";
import { getNavVariant, subscribeNavVariant } from "@/lib/navVariant";

// Die Kopfzeile in der gewählten Version: drei Klappmenüs, ein Band mit drei
// Spalten oder drei Etagen.
export default function TopMenu({ groups = [], font, waitingChats = 0 }) {
  const [variant, setVariant] = useState(getNavVariant);

  useEffect(() => subscribeNavVariant(setVariant), []);

  if (!groups.length) return null;

  const style = {
    gap: `${font?.gap ?? 8}px`,
    fontSize: `${font?.fontSize ?? 15}px`,
    fontWeight: font?.fontWeight ?? 700,
  };

  if (variant === "spalten") {
    return <NavSpalten groups={groups} style={style} waitingChats={waitingChats} />;
  }
  if (variant === "etagen") {
    return <NavEtagen groups={groups} style={style} waitingChats={waitingChats} />;
  }

  return (
    <nav className="hidden xl:flex items-center" style={style}>
      {groups.map((group) => (
        <NavGroup key={group.label} group={group} waitingChats={waitingChats} />
      ))}
    </nav>
  );
}