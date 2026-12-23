
import { Bell, ChevronDown, Search } from "lucide-react";
import { useCampaign } from "../../context/CampaignContext";

const Topbar = () => {
  const {
    campaigns,
    selectedCampaignId,
    setSelectedCampaignId,
  } = useCampaign();

  return (
    <header className="topbar">
      <div className="topbar-search">
        <Search size={18} />
        <input placeholder="Search companies, contacts..." />
        <span>Ctrl K</span>
      </div>

      <div className="topbar-actions">
        <div className="campaign-selector-wrapper">
            <span className="campaign-dot" />

            <select
                className="campaign-selector"
                value={selectedCampaignId}
                onChange={(e) => setSelectedCampaignId(e.target.value)}
            >
                <option value="all">All Campaigns</option>

                {campaigns.map((campaign) => (
                <option key={campaign.id} value={campaign.id}>
                    {campaign.name}
                </option>
                ))}
            </select>
            </div>

        <button className="notification-button">
          <Bell size={19} />
          <span className="notification-indicator" />
        </button>

        <div className="user-profile">
          <div className="avatar">SA</div>
          <div className="user-info">
            <strong>Administrator</strong>
            <span>Workspace Owner</span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Topbar;
