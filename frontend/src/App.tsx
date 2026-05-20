import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { LoadingScreen } from "@/components/LoadingScreen";
import { useBackendReady } from "@/hooks/useBackendReady";
import { ExercisesPage } from "@/pages/ExercisesPage";
import { ExerciseDetailPage } from "@/pages/ExerciseDetailPage";
import { RoutinesPage } from "@/pages/RoutinesPage";
import { ProgramsPage } from "@/pages/ProgramsPage";
import { VolumePage } from "@/pages/VolumePage";
import { SchedulePage } from "@/pages/SchedulePage";
import { TemplatesPage } from "@/pages/TemplatesPage";
import { MesocyclePage } from "@/pages/MesocyclePage";
import { BalancePage } from "@/pages/BalancePage";
import { ExportPage } from "@/pages/ExportPage";

function App() {
  const backendReady = useBackendReady();

  if (!backendReady) {
    return <LoadingScreen />;
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<ExercisesPage />} />
          <Route path="/exercises/:id" element={<ExerciseDetailPage />} />
          <Route path="/routines" element={<RoutinesPage />} />
          <Route path="/programs" element={<ProgramsPage />} />
          <Route path="/volume" element={<VolumePage />} />
          <Route path="/schedule" element={<SchedulePage />} />
          <Route path="/templates" element={<TemplatesPage />} />
          <Route path="/mesocycle" element={<MesocyclePage />} />
          <Route path="/balance" element={<BalancePage />} />
          <Route path="/export" element={<ExportPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
