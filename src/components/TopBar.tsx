import pfp from "../assets/pfp.png";
import "../css/TopBar.css";

/** Barra superior fixa, presente em todas as páginas (renderizada pelo Layout). */
function TopBar() {
    return (
        <header className="topbar">
            <div className="topbar-user" title="Usuário">
                <img className="topbar-avatar" src={pfp} alt="" />
                <span className="topbar-username">Usuário</span>
            </div>
        </header>
    );
}

export default TopBar;
