
import { createContext, useContext, useEffect, useState } from "react";
import { campaignService } from "../services/api/campaignService";

const CampaignContext = createContext(null);

export const CampaignProvider = ({ children }) => {
  const [campaigns, setCampaigns] = useState([]);
  const [selectedCampaignId, setSelectedCampaignId] = useState("all");

  useEffect(() => {
    const loadCampaigns = async () => {
     const data = await campaignService.getCampaigns();

    console.log("Campaign API returned:", data);
    console.log("Number of campaigns:", data.length);

    setCampaigns(data);
    };

    loadCampaigns();
  }, []);
  console.log("CampaignContext campaigns:", campaigns);
  const selectedCampaign =
    selectedCampaignId === "all"
      ? null
      : campaigns.find(
          (campaign) => campaign.id === Number(selectedCampaignId)
        ) || null;

  return (
    <CampaignContext.Provider
      value={{
        campaigns,
        selectedCampaignId,
        selectedCampaign,
        setSelectedCampaignId,
      }}
    >
      {children}
    </CampaignContext.Provider>
  );
};

export const useCampaign = () => {
  const context = useContext(CampaignContext);

  if (!context) {
    throw new Error(
      "useCampaign must be used inside CampaignProvider"
    );
  }

  return context;
};
