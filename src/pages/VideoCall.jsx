import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { cn } from "@/lib/utils";
import { Mic, MicOff, Video as VideoIcon, VideoOff, ArrowLeft, Home, MessageSquare, X, Lock, Eye, Share2, Bot, ChevronDown } from "lucide-react";
import { useCallSession } from "@/lib/CallContext";
import CallStage from "@/components/call/CallStage";
import CallControls from "@/components/call/CallControls";
import CallInvite from "@/components/call/CallInvite";
import CallWindows from "@/components/call/CallWindows";
import LiveToggle from "@/components/call/LiveToggle";
import RecordingBadge from "@/components/call/RecordingBadge";
import { loadWindows, subscribeWindows, toggleWindow, openWindow, closeWindow, setDock, setTextSize, setStageSplit } from "@/lib/callWindows";
import { onUiCommand, takePendingUiCommand, clearUiCommand } from "@/lib/ownerUi";
import { normalizeCallCode, callInviteUrl } from "@/lib/callLink";
import { readPreferredCamera, savePreferredCamera, phoneCameraUrl, markSourceAsked, sourceAlreadyAsked } from "@/lib/videoSource";
import VideoSourceDialog from "@/components/call/VideoSourceDialog";
import CallRoleToggle from "@/components/call/CallRoleToggle";
import CallGuestRole from "@/components/call/CallGuestRole";
import VoiceEditorDialog from "@/components/voice/VoiceEditorDialog";
import { getRooms, addRoom } from "@/lib/callRooms";
import { publicName } from "@/lib/displayName";

export default function VideoCall() {
  const { token: rawToken } = useParams();
  const token = normalizeCallCode(rawToken);
  const navigate = useNavigate();
  // Der Call selbst liegt eine Ebene höher — deshalb läuft er weiter, wenn du
  // zwischendurch im Dashboard etwas zeigst.
  const call = useCallSession();
  const [myName, setMyName] = useState("");
  // Einladen darf nur der Besitzer — für alle anderen bleibt es unsichtbar.
  const [isOwner, setIsOwner] = useState(false);
  const [windows, setWindows] = useState(() => loadWindows());
  const [rooms, setRooms] = useState(() => getRooms());
  // Beim Start einer Sitzung einmal nach der Videoquelle fragen — und zwar
  // unabhängig davon, ob die Sitzung gerade frisch gestartet wurde oder du
  // noch auf dem Beitritts-Bildschirm stehst.
  const [sourceOpen, setSourceOpen] = useState(() => !sourceAlreadyAsked(call.session?.startedAt || token));
  const [camChoice, setCamChoice] = useState(() => readPreferredCamera());

  // Schließen heißt: gefragt. Danach kommt der Dialog in dieser Sitzung nicht wieder.
  const closeSource = (open) => {
    setSourceOpen(open);
    if (!open) markSourceAsked(call.session?.startedAt || token);
  };

  // Beitreten heißt: die Wahl wurde schon getroffen — nicht gleich noch einmal fragen.
  const joinNow = () => {
    const startedAt = Date.now();
    markSourceAsked(startedAt);
    call.start({ token, roomNumber, name: myName, startedAt });
  };

  useEffect(() => subscribeWindows(() => setWindows(loadWindows())), []);

  // Persönliche Fenster-Befehle aus der zentralen Eingabe landen hier.
  useEffect(() => {
    const apply = (cmd) => {
      if (!cmd) return;
      const panel = cmd.params?.panel;
      if (cmd.action === "open_panel" && panel) openWindow(panel);
      if (cmd.action === "hide_panel" && panel) closeWindow(panel);
      if (cmd.action === "move_panel") setDock(cmd.params?.side);
      if (cmd.action === "set_text_size") setTextSize(cmd.params?.size);
    };
    apply(takePendingUiCommand());
    clearUiCommand();
    return onUiCommand(apply);
  }, []);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const me = await base44.auth.me();
        if (alive) {
          setMyName(publicName(me, ""));
          setIsOwner(me?.role === "admin");
        }
      } catch (e) { /* not logged in */ }
    })();
    return () => { alive = false; };
  }, []);

  const {
    status, error, peers, isHost, camOn, micOn,
    attachLocal, toggleCam, toggleMic,
    messages, sendChat, sendChatVoice, sharing, toggleShare, addScreen, removeScreen, screens, mySeat,
    getLocalVideo, myScreen,
    devices, activeDevice, listDevices, switchDevice,
    mode, setMode, watchers, closed,
    invites, createInvite, revokeInvite,
    stage, stageLines, openStage, closeStage, sayOnStage,
  } = call;

  // Läuft hier wirklich dieser Raum? Sonst zeigst du den Beitritt.
  const joined = call.joined && call.session?.token === token;
  const wantCam = call.wantCam;
  const wantMic = call.wantMic;

  // Die Raumnummer steht im Link — so wissen beide Seiten, welcher Raum gemeint ist.
  const urlRoom = Number(new URLSearchParams(window.location.search).get("r")) || 0;
  const roomNumber = urlRoom || rooms.find((r) => r.token === token)?.number || 1;
  const inviteLink = callInviteUrl(token, roomNumber);
  // Derselbe Code = derselbe Raum. Sichtbar für alle, damit das sofort prüfbar ist.
  const prettyCode = `${token.slice(0, 4)}-${token.slice(4)}`;

  const openRoom = (room) => navigate(`/call/${room.token}?r=${room.number}`);
  const newRoom = () => {
    const room = addRoom();
    setRooms(getRooms());
    openRoom(room);
  };

  if (!joined) {
    return (
      <div className="fixed inset-0 bg-background flex flex-col items-center justify-center p-6 overflow-y-auto">
        {/* Immer sichtbar — hier hängt niemand fest. */}
        <button
          onClick={() => navigate("/")}
          className="fixed top-4 left-4 z-50 inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-border text-sm text-foreground hover:text-primary transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Zurück
        </button>
        <div className="w-full max-w-md text-center py-8">
          <h1 className="font-display text-2xl text-foreground">Video-Call beitreten</h1>
          <p className="mt-3 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-elevated border border-border text-xs text-muted-foreground">
            <span className="font-semibold text-foreground">Chatraum {roomNumber}</span>
            <span className="font-mono tracking-[0.25em] text-foreground">{prettyCode}</span>
          </p>
          <p className="text-sm text-muted-foreground mt-3">
            Du entscheidest selbst, was du teilst. Kamera und Mikrofon kannst du jederzeit wieder ausschalten.
          </p>
          <p className="text-xs text-muted-foreground mt-2">Alle mit demselben Code sind im selben Raum.</p>

          {window.self !== window.top && (
            <div className="mt-6 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 text-left">
              <p className="text-sm font-medium text-foreground mb-1">Kamera startet in der Vorschau nicht</p>
              <p className="text-xs text-muted-foreground mb-3">Die Vorschau blockiert Kamera und Mikrofon. Öffne die App in einem eigenen Tab — dort läuft der Video-Call.</p>
              <button onClick={() => window.open(window.location.href, "_blank")} className="px-4 py-2 rounded-full bg-primary text-primary-foreground text-xs font-semibold">
                In neuem Tab öffnen
              </button>
            </div>
          )}

          <div className="mt-6 text-left">
            <label className="text-[11px] font-semibold tracking-wider uppercase text-muted-foreground">Dein Name im Call</label>
            <input
              value={myName}
              onChange={(e) => setMyName(e.target.value)}
              placeholder="Wie sollen dich die anderen nennen?"
              className="mt-2 w-full px-4 py-2.5 rounded-full bg-background border border-border text-sm text-foreground caret-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50"
            />
            <p className="mt-2 text-xs text-muted-foreground">Ohne Konto, ohne Anmeldung — nur dein Name.</p>
          </div>

          <div className="mt-6 rounded-2xl border border-border bg-elevated/60 p-4 text-left">
            <p className="text-[11px] font-semibold tracking-wider uppercase text-muted-foreground">Videoquelle</p>
            <p className="mt-1 text-sm text-foreground truncate">
              {devices.video.find((d) => d.id === camChoice)?.label || "Automatisch — die erste Kamera"}
            </p>
            <button
              onClick={() => setSourceOpen(true)}
              className="mt-3 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-elevated border border-border text-xs font-semibold text-foreground hover:text-primary transition-colors"
            >
              <VideoIcon className="w-4 h-4" /> Quelle wählen — Kamera oder Handy
            </button>
          </div>

          <div className="flex gap-3 justify-center mt-6">
            <button
              onClick={() => call.setWantCam((v) => !v)}
              className={cn("inline-flex items-center gap-2 px-5 py-3 rounded-full text-sm font-semibold transition-colors", wantCam ? "bg-primary text-primary-foreground" : "bg-elevated text-muted-foreground")}
            >
              {wantCam ? <VideoIcon className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
              Kamera {wantCam ? "an" : "aus"}
            </button>
            <button
              onClick={() => call.setWantMic((v) => !v)}
              className={cn("inline-flex items-center gap-2 px-5 py-3 rounded-full text-sm font-semibold transition-colors", wantMic ? "bg-primary text-primary-foreground" : "bg-elevated text-muted-foreground")}
            >
              {wantMic ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
              Mikrofon {wantMic ? "an" : "aus"}
            </button>
          </div>

          <button
            onClick={joinNow}
            className="w-full mt-6 px-6 py-3.5 rounded-full bg-primary text-primary-foreground font-semibold"
          >
            Jetzt beitreten
          </button>

          {isOwner && (
            <div className="mt-8 pt-6 border-t border-border text-left">
              <p className="text-xs text-muted-foreground mb-3">Du bist in <span className="font-semibold text-foreground">Chatraum {roomNumber}</span>. Teile diesen Link mit so vielen Leuten, wie du willst — Code, QR-Code und fertiger Text stecken mit drin:</p>
              <CallInvite url={inviteLink} code={token} label={`Chatraum ${roomNumber} einladen`} className="w-full justify-center" />
            </div>
          )}
        </div>

        <VideoSourceDialog
          open={sourceOpen}
          onOpenChange={closeSource}
          devices={devices}
          activeId={camChoice}
          onPick={(id) => { savePreferredCamera(id); setCamChoice(id); }}
          onListDevices={listDevices}
          phoneUrl={phoneCameraUrl(token, roomNumber)}
          roomNumber={roomNumber}
        />
      </div>
    );
  }

  // Der Gastgeber hat den Raum zugemacht — hier kommt niemand mehr rein.
  if (closed) {
    return (
      <div className="fixed inset-0 bg-background flex flex-col items-center justify-center p-6 text-center">
        <button
          onClick={() => { call.leave(); navigate("/"); }}
          className="fixed top-4 left-4 z-50 inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-border text-sm text-foreground hover:text-primary transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Zurück
        </button>
        <Lock className="w-10 h-10 text-muted-foreground mb-4" />
        <h1 className="font-display text-2xl text-foreground mb-2">Dieser Raum ist geschlossen</h1>
        <p className="text-sm text-muted-foreground max-w-sm">
          Der Gastgeber lässt gerade niemanden Neues herein. Öffne den persönlichen Einladungslink, den du bekommen hast — der öffnet die Tür.
        </p>
      </div>
    );
  }

  const statusLabel =
    status === "live" ? `${peers.length + 1} Personen im Call` :
    status === "waiting" ? "Warte auf weitere Teilnehmer…" :
    status === "error" ? "Fehler" : "Verbinde…";

  const windowsOpen = windows.open.length > 0;

  // Das Feld unter dem Video: auf- und zuklappen. Zuklappen heißt nur „nicht
  // sichtbar" — nichts wird gelöscht.
  const togglePanel = () => {
    if (windowsOpen) windows.open.forEach((id) => closeWindow(id));
    else openWindow("chat");
  };

  return (
    <div className="fixed inset-0 bg-background flex flex-col">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 px-3 sm:px-4 py-2 border-b border-border flex-shrink-0">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <button
            onClick={() => navigate("/")}
            title="Zurück zur Startseite"
            className="w-8 h-8 rounded-full bg-elevated text-muted-foreground flex items-center justify-center flex-shrink-0 hover:text-foreground transition-colors"
          >
            <Home className="w-4 h-4" />
          </button>
          <span className={cn("w-2.5 h-2.5 rounded-full flex-shrink-0", status === "live" ? "bg-emerald-500" : status === "error" ? "bg-destructive" : "bg-amber-500 animate-pulse")} />
          <span className="text-sm text-foreground font-medium truncate">{statusLabel}</span>
          <span className="px-2.5 py-1 rounded-full bg-elevated border border-border text-[11px] text-muted-foreground flex-shrink-0">
            <span className="font-semibold text-foreground">Chatraum {roomNumber}</span>
            <span className="font-mono tracking-[0.2em] ml-2">{prettyCode}</span>
          </span>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {isHost && watchers > 0 && (
            <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-violet-600/20 text-violet-300 text-[11px] font-semibold whitespace-nowrap flex-shrink-0">
              <Eye className="w-3 h-3" /> {watchers} Zuschauer
            </span>
          )}
          <button
            onClick={() => toggleWindow("chat")}
            title="Chat im Call"
            className={cn("relative w-9 h-9 rounded-full flex items-center justify-center transition-colors", windows.open.includes("chat") ? "bg-primary text-primary-foreground" : "bg-elevated text-muted-foreground hover:text-foreground")}
          >
            <MessageSquare className="w-4 h-4" />
            {!windows.open.includes("chat") && messages.length > 0 && (
              <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-primary text-primary-foreground text-[10px] flex items-center justify-center font-bold">{messages.length}</span>
            )}
          </button>
          <button
            onClick={() => toggleWindow("bot")}
            title="Parallel mit deinem Bot schreiben"
            className={cn("inline-flex items-center gap-1.5 px-3 h-9 rounded-full text-xs font-semibold transition-colors", windows.open.includes("bot") ? "bg-primary text-primary-foreground" : "bg-elevated text-muted-foreground hover:text-foreground")}
          >
            <Bot className="w-4 h-4" /> <span className="hidden sm:inline">Bot</span>
          </button>
          {/* Mitten in der Sitzung: Kamera wechseln oder die Stimmen aufmachen. */}
          <button
            onClick={() => setSourceOpen(true)}
            title="Videoquelle wechseln — Kamera am Gerät oder das Handy"
            className="inline-flex items-center gap-1.5 px-3 h-9 rounded-full text-xs font-semibold bg-elevated text-muted-foreground hover:text-foreground transition-colors"
          >
            <VideoIcon className="w-4 h-4" /> <span className="hidden sm:inline">Quelle</span>
          </button>
          <VoiceEditorDialog />
          <CallRoleToggle />
          <CallGuestRole token={token} isHost={isHost} onAnnounce={(label) => sendChat(`📝 Gast-Rolle: ${label} — das Szenario passt sich für ihn an.`)} />
          {isOwner && (
            <button
              onClick={() => toggleWindow("share")}
              title="Alles zum Weitergeben"
              className={cn("inline-flex items-center gap-1.5 px-3 h-9 rounded-full text-xs font-semibold transition-colors", windows.open.includes("share") ? "bg-primary text-primary-foreground" : "bg-elevated text-muted-foreground hover:text-foreground")}
            >
              <Share2 className="w-4 h-4" /> <span className="hidden sm:inline">Teilen</span>
            </button>
          )}
          {isHost && <LiveToggle token={token} hostName={myName} />}
          <RecordingBadge token={token} myName={myName} isOwner={isOwner} />
          {isHost && (
            <span className="px-2.5 py-1 rounded-full bg-primary/15 text-primary text-[11px] font-semibold uppercase tracking-wider flex-shrink-0">
              Gastgeber
            </span>
          )}
        </div>
      </div>

      <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
        <CallStage
          localVideoRef={attachLocal}
          camOn={camOn}
          micOn={micOn}
          myName={myName || "Du"}
          peers={peers}
          getVideo={getLocalVideo}
          myScreen={myScreen}
          split={windows.stageSplit}
          onSplit={setStageSplit}
        />

        {/* Der Chat sitzt direkt unter dem Video — ein Feld zum Aufklappen. */}
        <div className="flex-shrink-0 border-t-2 border-border bg-card">
          <button
            onClick={togglePanel}
            title="Chat unter dem Video auf- oder zuklappen"
            className="w-full flex items-center gap-2 px-3 sm:px-4 py-2.5 text-left"
          >
            <MessageSquare className="w-4 h-4 text-primary" />
            <span className="text-[13px] font-bold text-foreground">Chat</span>
            {messages.length > 0 && (
              <span className="min-w-5 h-5 px-1.5 rounded-full bg-primary text-primary-foreground text-[11px] font-bold flex items-center justify-center">
                {messages.length}
              </span>
            )}
            <span className="ml-auto text-[12px] font-semibold text-muted-foreground">
              {windowsOpen ? "zuklappen" : "aufklappen"}
            </span>
            <ChevronDown className={cn("w-4 h-4 text-muted-foreground transition-transform", windowsOpen && "rotate-180")} />
          </button>
        </div>

        {windowsOpen && (
          <aside className="flex-shrink-0 h-[42%] min-h-[200px] border-t-2 border-border flex flex-col bg-card">
            <CallWindows
              messages={messages}
              mySeat={mySeat}
              onSend={sendChat}
              onSendVoice={sendChatVoice}
              token={token}
              roomNumber={roomNumber}
              rooms={rooms}
              isHost={isHost}
              onOpen={openRoom}
              onNewRoom={newRoom}
              invites={invites}
              onCreateInvite={createInvite}
              onRevokeInvite={revokeInvite}
              stage={stage}
              stageLines={stageLines}
              onOpenStage={openStage}
              onCloseStage={closeStage}
              onSayStage={sayOnStage}
            />
          </aside>
        )}
      </div>

      {error && (
        <div className="px-4 pb-3 text-center">
          <p className="text-xs text-destructive mb-2">{error}</p>
          {window.self !== window.top && (
            <button
              onClick={() => window.open(window.location.href, "_blank")}
              className="px-4 py-2 rounded-full bg-primary text-primary-foreground text-xs font-semibold"
            >
              In neuem Tab öffnen — dort läuft die Kamera
            </button>
          )}
        </div>
      )}

      {/* Auch mitten in der Sitzung: Kamera umschalten, das Handy dazuholen. */}
      <VideoSourceDialog
        open={sourceOpen}
        onOpenChange={closeSource}
        devices={devices}
        activeId={camChoice}
        onPick={(id) => { savePreferredCamera(id); setCamChoice(id); switchDevice(id); }}
        onListDevices={listDevices}
        phoneUrl={phoneCameraUrl(token, roomNumber)}
        roomNumber={roomNumber}
      />

      <CallControls
        micOn={micOn}
        camOn={camOn}
        toggleMic={toggleMic}
        toggleCam={toggleCam}
        sharing={sharing}
        onToggleShare={toggleShare}
        onAddScreen={addScreen}
        onRemoveScreen={removeScreen}
        screens={screens}
        devices={devices}
        activeDevice={activeDevice}
        onPickDevice={switchDevice}
        onListDevices={listDevices}
        mode={mode}
        setMode={setMode}
        onEnd={() => { call.leave(); navigate("/live"); }}
        isHost={isHost}
      />
    </div>
  );
}