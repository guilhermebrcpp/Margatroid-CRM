import Clients from './pages/Clients';
import HomePage from './pages/HomePage';
import Projects from './pages/Projects';
import { ContactsProvider } from './context/ContactsContext';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Chamados from './pages/Chamados';
import Layout from './components/Layout';

function App() {
  return (
    <ContactsProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout/>}>
            <Route path="/" element={<HomePage/>} />
            <Route path="/clientes" element={<Clients/>} />
            <Route path="/projetos" element={<Projects/>} />
            <Route path="/chamados" element={<Chamados/>} />
            <Route path="/clientes/:cnpj/editar" element={<Clients/>} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ContactsProvider>
  );
}

export default App;
