// src/App.jsx
import { BrowserRouter, Routes, Route, NavLink } from "react-router-dom";
import Post from "./pages/post";
import FindQuestions from "./pages/Findquestion";
import "./styles/styles.css"; // make sure CSS is imported

export default function App() {
    const linkClass = ({ isActive }) =>
        "navlink" + (isActive ? " navlink--active" : "");

    return (
        <BrowserRouter>
            <header className="topbar">
                <nav className="nav">
                    <NavLink to="/post" className={linkClass}>
                        Post Article
                    </NavLink>
                    <NavLink to="/questions" className={linkClass}>
                        Find Questions
                    </NavLink>
                </nav>
            </header>

            <main className="container">
                <Routes>
                    <Route path="/post" element={<Post />} />
                    <Route path="/questions" element={<FindQuestions />} />
                    <Route path="*" element={<FindQuestions />} />
                </Routes>
            </main>
        </BrowserRouter>
    );
}
