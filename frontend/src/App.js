import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import TitleSlide from "@/pages/TitleSlide";

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<TitleSlide />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
