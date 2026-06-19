import { AppHeader } from "./components/layout/AppHeader";
import { DashboardShell } from "./components/layout/DashboardShell";
import { VideoForm } from "./components/VideoForm";

export default function Home() {
  return (
    <DashboardShell>
      <AppHeader />
      <VideoForm />
    </DashboardShell>
  );
}
