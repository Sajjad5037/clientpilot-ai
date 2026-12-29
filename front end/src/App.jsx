
import { BrowserRouter, Routes, Route } from "react-router-dom";

import MainLayout from "./components/layout/MainLayout";
import ProtectedRoute from "./components/auth/ProtectedRoute";

import Login from "./pages/Login/Login";

import Dashboard from "./pages/Dashboard/Dashboard";
import Campaigns from "./pages/Campaigns/Campaigns";
import CampaignDetails from "./pages/Campaigns/CampaignDetails";
import Companies from "./pages/Companies/Companies";
import CompanyDetails from "./pages/Companies/CompanyDetails";
import Research from "./pages/Research/Research";
import ResearchRunDetails from "./pages/Research/ResearchRunDetails";
import Contacts from "./pages/Contacts/Contacts";
import ContactDetails from "./pages/Contacts/ContactDetails";
import Outreach from "./pages/Outreach/Outreach";
import OutreachDetails from "./pages/Outreach/OutreachDetails";
import Pipeline from "./pages/Pipeline/Pipeline";
import Settings from "./pages/Settings/Settings";
import AgentActivity from "./pages/Settings/AgentActivity";
import ExecutionDetails from "./pages/Settings/ExecutionDetails";

const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public login page */}
        <Route path="/login" element={<Login />} />

        {/* Protected application */}
        <Route element={<ProtectedRoute />}>
          <Route element={<MainLayout />}>
            <Route path="/" element={<Dashboard />} />

            <Route path="/campaigns/:id" element={<CampaignDetails />} />
            <Route path="/campaigns" element={<Campaigns />} />

            <Route path="/companies/:id" element={<CompanyDetails />} />
            <Route path="/companies" element={<Companies />} />

            <Route path="/research/:id" element={<ResearchRunDetails />} />
            <Route path="/research" element={<Research />} />

            <Route path="/contacts/:id" element={<ContactDetails />} />
            <Route path="/contacts" element={<Contacts />} />

            <Route path="/outreach/:id" element={<OutreachDetails />} />
            <Route path="/outreach" element={<Outreach />} />

            <Route path="/pipeline" element={<Pipeline />} />

            <Route path="/settings" element={<Settings />} />
            <Route path="/agent-activity" element={<AgentActivity />} />
            <Route path="/agent-activity/:id" element={<ExecutionDetails />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
};

export default App;
