import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import ScrollToTop from './components/ScrollToTop';
// Add page imports here
import Home from '@/pages/Home';
import AdminStart from '@/pages/AdminStart';
import Artanis from '@/pages/Artanis';
import Tania from '@/pages/Tania';
import Couple from '@/pages/Couple';
import Admin from '@/pages/Admin';
import Layout from '@/components/Layout';
import AgeGate from '@/components/AgeGate';
import Explore from '@/pages/Explore';
import Videos from '@/pages/Videos';
import Photos from '@/pages/Photos';
import MeineGalerie from '@/pages/MeineGalerie';
import Stories from '@/pages/Stories';
import Topics from '@/pages/Topics';
import Library from '@/pages/Library';
import Live from '@/pages/Live';
import Interactive from '@/pages/Interactive';
import Messages from '@/pages/Messages';
import RequestPage from '@/pages/RequestPage';
import Account from '@/pages/Account';
import ExperiencePlayer from '@/pages/ExperiencePlayer';
import Profile from '@/pages/Profile';
import Groups from '@/pages/Groups';
import StartCall from '@/pages/StartCall';
import VideoCall from '@/pages/VideoCall';
import Studio from '@/pages/Studio';
import ExternalStudioPage from '@/pages/ExternalStudioPage';
import Community from '@/pages/Community';
import Coins from '@/pages/Coins';
import InviteClaim from '@/components/InviteClaim';
import CreatorDetail from '@/pages/CreatorDetail';
import Contests from '@/pages/Contests';
import ContestDetail from '@/pages/ContestDetail';
import AiVideoCall from '@/pages/AiVideoCall';
import Leitstand from '@/pages/Leitstand';
import Therapy from '@/pages/Therapy';
import TherapyArchiv from '@/pages/TherapyArchiv';
import Beitritt from '@/pages/Beitritt';
import ShareLanding from '@/pages/ShareLanding';
import SitzungsVorlagen from '@/pages/SitzungsVorlagen';
import PayLinks from '@/pages/PayLinks';
import Pay from '@/pages/Pay';
import TherapySession from '@/pages/TherapySession';
import OwnerConsole from '@/pages/OwnerConsole';
import Dock from '@/pages/Dock';
import WaitingChatAlert from '@/components/WaitingChatAlert';
import HostLiveAlert from '@/components/HostLiveAlert';
import OnboardingIntro from '@/components/onboarding/OnboardingIntro';
import Tutorial from '@/pages/Tutorial';
import TutorialPlayer from '@/components/tutorial/TutorialPlayer';
import Baukasten from '@/pages/Baukasten';
import Anleitung from '@/pages/Anleitung';
import ModelPlan from '@/pages/ModelPlan';
import Archive from '@/pages/Archive';
import ContentPlan from '@/pages/ContentPlan';
import SalesDashboard from '@/pages/SalesDashboard';
import VoiceStudio from '@/pages/VoiceStudio';
import CreatorStudio from '@/pages/CreatorStudio';
import BetreiberStudio from '@/pages/BetreiberStudio';
import PromptStudio from '@/pages/PromptStudio';
import Sandbox from '@/pages/Sandbox';
import UserPreview from '@/pages/UserPreview';
import Legal from '@/pages/Legal';
import NarratorStudio from '@/pages/NarratorStudio';
import Struktur from '@/pages/Struktur';
import Arbeitspapier from '@/pages/Arbeitspapier';
import SeitenBau from '@/pages/SeitenBau';
import BaukastenUebersicht from '@/pages/BaukastenUebersicht';
import MeineSeite from '@/pages/MeineSeite';
import SeitePublic from '@/pages/SeitePublic';
import Spickzettel from '@/pages/Spickzettel';
import IdeenOrdner from '@/pages/IdeenOrdner';
import BananaStudio from '@/pages/BananaStudio';
import Kulisse from '@/pages/Kulisse';
import Lernordner from '@/pages/Lernordner';
import Leitfaden from '@/pages/Leitfaden';
import Palette from '@/pages/Palette';
import CharakterStudio from '@/pages/CharakterStudio';
import Mitmachen from '@/pages/Mitmachen';
import BotImport from '@/pages/BotImport';
import TrainingsAssistent from '@/pages/TrainingsAssistent';
import Vorleser from '@/pages/Vorleser';
import CharakterDetail from '@/pages/CharakterDetail';
import Logbuch from '@/pages/Logbuch';
import ChatModul from '@/pages/ChatModul';
import Hilfe from '@/pages/Hilfe';
import StoryDashboard from '@/pages/StoryDashboard';
import Werkstatt from '@/pages/Werkstatt';
import Sammelgalerie from '@/pages/Sammelgalerie';
import Schnittstelle from '@/pages/Schnittstelle';
import StudioHilfe from '@/pages/StudioHilfe';
import TrainingsZentrale from '@/pages/TrainingsZentrale';
import StudioUebersicht from '@/pages/StudioUebersicht';
import Resultate from '@/pages/Resultate';
import Spielbar from '@/pages/Spielbar';
import { CallProvider } from '@/lib/CallContext';
import FloatingCall from '@/components/call/FloatingCall';
import LiveEdgeChat from '@/components/LiveEdgeChat';
import PrivateBuild from '@/components/PrivateBuild';
import NarratorCompanion from '@/components/narrator/NarratorCompanion';
import CreateConsole from '@/components/creator/CreateConsole';
import ImportStatusPill from '@/components/import/ImportStatusPill';
import GodPencilLayer from '@/components/god/GodPencilLayer';
import GodNotesBar from '@/components/god/GodNotesBar';
import GuideConsole from '@/components/god/GuideConsole';
import FloatingZones from '@/components/floating/FloatingZones';
import DesignEditorButton from '@/components/design/DesignEditorButton';
import BegleitungLauncher from '@/components/begleitung/BegleitungLauncher';
import RunningSessionLink from '@/components/therapy/RunningSessionLink';

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin } = useAuth();

  // Show loading spinner while checking app public settings or auth
  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
      </div>
    );
  }

  // Handle authentication errors
  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    } else if (authError.type === 'auth_required') {
      // Redirect to login automatically
      navigateToLogin();
      return null;
    }
  }

  // Render the main app
  return (
    <>
      <InviteClaim />
      <WaitingChatAlert />
      <HostLiveAlert />
      <OnboardingIntro />
      <TutorialPlayer />
      <FloatingZones />
      <DesignEditorButton />
      <BegleitungLauncher />
      <RunningSessionLink />
      <FloatingCall />
      <LiveEdgeChat />
      <NarratorCompanion />
      <CreateConsole />
      <ImportStatusPill />
      <GodPencilLayer />
      <GodNotesBar />
      <GuideConsole />
      <Routes>
      {/* Add your page Route elements here */}
      <Route path="/beitreten" element={<Beitritt />} />
      <Route path="/s/:slug" element={<ShareLanding />} />
      <Route path="/experience/:id" element={<ExperiencePlayer />} />
      <Route path="/ai-call/:id" element={<AiVideoCall />} />
      <Route path="/call" element={<StartCall />} />
      <Route path="/call/:token" element={<VideoCall />} />
      <Route path="/pay/:token" element={<Pay />} />
      <Route path="/creator-studio" element={<CreatorStudio />} />
      <Route path="/betreiber" element={<BetreiberStudio />} />
      {/* Das Chat-Modul läuft ohne Rahmen der Plattform — eigenständig und einbettbar. */}
      <Route path="/chatmodul" element={<ChatModul />} />
      <Route path="/" element={<Home />} />
      <Route element={<Layout />}>
        <Route path="/artanis" element={<Artanis />} />
        <Route path="/tania" element={<Tania />} />
        <Route path="/couple" element={<Couple />} />
        <Route path="/explore" element={<Explore />} />
        <Route path="/videos" element={<Videos />} />
        <Route path="/photos" element={<Photos />} />
        <Route path="/galerie" element={<MeineGalerie />} />
        <Route path="/stories" element={<Stories />} />
        <Route path="/topics" element={<Topics />} />
        <Route path="/library" element={<Library />} />
        <Route path="/live" element={<Live />} />
        <Route path="/interactive" element={<Interactive />} />
        <Route path="/messages" element={<Messages />} />
        <Route path="/request" element={<RequestPage />} />
        <Route path="/account" element={<Account />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/groups" element={<Groups />} />
        <Route path="/community" element={<Community />} />
        <Route path="/coins" element={<Coins />} />
        <Route path="/studio" element={<Studio />} />
        <Route path="/leitstand" element={<Leitstand />} />
        <Route path="/owner" element={<OwnerConsole />} />
        <Route path="/therapy" element={<Therapy />} />
        <Route path="/therapy-archiv" element={<TherapyArchiv />} />
        <Route path="/sitzungs-vorlagen" element={<SitzungsVorlagen />} />
        <Route path="/therapy/:id" element={<TherapySession />} />
        <Route path="/paylinks" element={<PayLinks />} />
        <Route path="/creator/:id" element={<CreatorDetail />} />
        <Route path="/contests" element={<Contests />} />
        <Route path="/contests/:id" element={<ContestDetail />} />
        <Route path="/tutorial" element={<Tutorial />} />
        <Route path="/anleitung" element={<Anleitung />} />
        <Route path="/spickzettel" element={<Spickzettel />} />
        <Route path="/ideen" element={<IdeenOrdner />} />
        <Route path="/kulisse" element={<Kulisse />} />
        <Route path="/lernordner" element={<Lernordner />} />
        <Route path="/leitfaden" element={<Leitfaden />} />
        <Route path="/charakter" element={<CharakterStudio />} />
        <Route path="/charakter/:id" element={<CharakterDetail />} />
        <Route path="/mitmachen" element={<Mitmachen />} />
        <Route path="/vorleser" element={<Vorleser />} />
        <Route path="/hilfe" element={<Hilfe />} />
        <Route path="/planung" element={<ContentPlan />} />
        <Route path="/verkauf" element={<SalesDashboard />} />
        <Route path="/vorschau" element={<UserPreview />} />
        <Route path="/struktur" element={<Struktur />} />
        <Route path="/arbeitspapier" element={<Arbeitspapier />} />
        <Route path="/seitenbau" element={<SeitenBau />} />
        <Route path="/uebersicht" element={<BaukastenUebersicht />} />
        <Route path="/seite" element={<MeineSeite />} />
        <Route path="/seite/:slug" element={<SeitePublic />} />
        <Route path="/recht" element={<Legal />} />
        <Route path="/recht/:section" element={<Legal />} />
      </Route>
      {/* Privater Bau- und Trainingsbereich — komplett isoliert vom öffentlichen
          Layout: eigene Hülle, nur Besitzerin (admin). */}
      <Route element={<PrivateBuild />}>
        <Route path="/admin" element={<Admin />} />
        <Route path="/admin/startseite" element={<AdminStart />} />
        <Route path="/externes-studio" element={<ExternalStudioPage />} />
        <Route path="/dock" element={<Dock />} />
        <Route path="/baukasten" element={<Baukasten />} />
        <Route path="/stimmen" element={<VoiceStudio />} />
        <Route path="/banana" element={<BananaStudio />} />
        <Route path="/palette" element={<Palette />} />
        <Route path="/botimport" element={<BotImport />} />
        <Route path="/trainingsset" element={<TrainingsAssistent />} />
        <Route path="/logbuch" element={<Logbuch />} />
        <Route path="/story-dashboard" element={<StoryDashboard />} />
        <Route path="/werkstatt" element={<Werkstatt />} />
        <Route path="/modellplan" element={<ModelPlan />} />
        <Route path="/archiv" element={<Archive />} />
        <Route path="/prompt" element={<PromptStudio />} />
        <Route path="/sandbox" element={<Sandbox />} />
        <Route path="/erzaehler" element={<NarratorStudio />} />
        <Route path="/sammelgalerie" element={<Sammelgalerie />} />
        <Route path="/schnittstelle" element={<Schnittstelle />} />
        <Route path="/studio-hilfe" element={<StudioHilfe />} />
        <Route path="/trainingszentrale" element={<TrainingsZentrale />} />
        <Route path="/studio-uebersicht" element={<StudioUebersicht />} />
        <Route path="/resultate" element={<Resultate />} />
        <Route path="/spielbar" element={<Spielbar />} />
        </Route>
      <Route path="*" element={<PageNotFound />} />
      </Routes>
    </>
  );
};


function App() {

  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <ScrollToTop />
          <CallProvider>
            <AgeGate />
            <AuthenticatedApp />
          </CallProvider>
        </Router>
        <Toaster />
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App