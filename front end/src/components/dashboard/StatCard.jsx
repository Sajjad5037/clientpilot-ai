
import {
  Building2,
  Target,
  Users,
  Mail,
  TrendingUp,
} from "lucide-react";

const iconMap = {
  business: Building2,
  target: Target,
  people: Users,
  mail: Mail,
};

const StatCard = ({ title, value, change, description, icon }) => {
  const Icon = iconMap[icon] || Building2;

  return (
    <div className="stat-card">
      <div className="stat-card-top">
        <div>
          <p className="stat-title">{title}</p>
          <h2 className="stat-value">{value}</h2>
        </div>

        <div className="stat-icon">
          <Icon size={21} />
        </div>
      </div>

      <div className="stat-card-bottom">
        <span className="stat-change">
          <TrendingUp size={14} />
          {change}
        </span>

        <span className="stat-description">{description}</span>
      </div>
    </div>
  );
};

export default StatCard;
