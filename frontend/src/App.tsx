import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { ExercisesPage } from "@/pages/ExercisesPage";
import { ExerciseDetailPage } from "@/pages/ExerciseDetailPage";
import { RoutinesPage } from "@/pages/RoutinesPage";
import { ProgramsPage } from "@/pages/ProgramsPage";
import { VolumePage } from "@/pages/VolumePage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<ExercisesPage />} />
          <Route path="/exercises/:id" element={<ExerciseDetailPage />} />
          <Route path="/routines" element={<RoutinesPage />} />
          <Route path="/programs" element={<ProgramsPage />} />
          <Route path="/volume" element={<VolumePage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
