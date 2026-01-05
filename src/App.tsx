
import { BrowserRouter, Routes, Route } from "react-router-dom";
import HomePage from "./pages/HomePage";
import ProjectPage from "./pages/ProjectPage";
import NewProject from "./pages/NewProject";
import NewFromStatePage from "./pages/NewFromState";
import { MantineProvider } from '@mantine/core';
import '@mantine/core/styles.css';

function App() {
  return (
    <MantineProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/project/:id" element={<ProjectPage />} />
          <Route path="/new-project" element={<NewProject />} />
          <Route path="/new-from-state" element={<NewFromStatePage />} />
        </Routes>
      </BrowserRouter>
    </MantineProvider>
  );
}

export default App;
