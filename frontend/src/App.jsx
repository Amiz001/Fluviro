import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import SamplePage from "./pages/SamplePage";

function App() {
  return (
    <Router>
      <Routes>
        <Route exact path="/" element={<SamplePage />} />
      </Routes>
    </Router>
  );
}

export default App;
