import { Outlet } from "react-router-dom";
import DashBoard from "./DashBoard";
import TopBar from "./TopBar";

/**
 * Estrutura comum de todas as páginas: menu lateral à esquerda e, ao lado, a barra superior
 * com o usuário e o conteúdo da página (que rola sozinho, mantendo a barra sempre visível).
 */
function Layout() {
    return (
        <div style={{ display: "flex", height: "100vh", overflow: "hidden" }}>
            <DashBoard />
            <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
                <TopBar />
                <main style={{ flex: 1, minHeight: 0, overflow: "auto" }}>
                    <Outlet />
                </main>
            </div>
        </div>
    );
}

export default Layout;
