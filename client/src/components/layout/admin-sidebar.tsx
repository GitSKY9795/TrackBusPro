import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface AdminSidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const sidebarItems = [
  {
    id: "dashboard",
    label: "Dashboard",
    icon: "fas fa-tachometer-alt",
    description: "System overview and metrics",
  },
  {
    id: "fleet",
    label: "Fleet Management",
    icon: "fas fa-bus",
    description: "Manage buses and drivers",
  },
  {
    id: "issues",
    label: "Issue Management",
    icon: "fas fa-flag",
    description: "Handle reported incidents",
  },
  {
    id: "analytics",
    label: "Analytics",
    icon: "fas fa-chart-bar",
    description: "Reports and insights",
  },
  {
    id: "users",
    label: "User Management",
    icon: "fas fa-users",
    description: "Manage user accounts",
  },
];

export default function AdminSidebar({ activeTab, onTabChange }: AdminSidebarProps) {
  return (
    <aside className="w-64 bg-card border-r shadow-sm h-screen sticky top-16 z-40">
      <nav className="p-4 space-y-2">
        <div className="px-3 py-2 mb-4">
          <h2 className="text-lg font-semibold text-foreground">Administration</h2>
          <p className="text-xs text-muted-foreground">System management tools</p>
        </div>
        
        {sidebarItems.map((item) => (
          <Button
            key={item.id}
            onClick={() => onTabChange(item.id)}
            variant={activeTab === item.id ? "default" : "ghost"}
            className={cn(
              "w-full justify-start text-left h-auto p-3",
              activeTab === item.id 
                ? "bg-primary text-primary-foreground" 
                : "hover:bg-muted text-muted-foreground hover:text-foreground"
            )}
            data-testid={`nav-${item.id}`}
          >
            <div className="flex items-start space-x-3">
              <i className={`${item.icon} text-lg mt-0.5 ${
                activeTab === item.id ? "text-primary-foreground" : "text-muted-foreground"
              }`}></i>
              <div className="text-left">
                <div className={`font-medium text-sm ${
                  activeTab === item.id ? "text-primary-foreground" : "text-foreground"
                }`}>
                  {item.label}
                </div>
                <div className={`text-xs mt-0.5 ${
                  activeTab === item.id ? "text-primary-foreground/80" : "text-muted-foreground"
                }`}>
                  {item.description}
                </div>
              </div>
            </div>
          </Button>
        ))}
      </nav>
      
      {/* Emergency Status Panel */}
      <div className="absolute bottom-4 left-4 right-4">
        <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-3">
          <div className="flex items-center space-x-2 mb-2">
            <i className="fas fa-shield-check text-amber-600 text-sm"></i>
            <span className="text-xs font-medium text-amber-800 dark:text-amber-200">System Status</span>
          </div>
          <div className="space-y-1 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-amber-700 dark:text-amber-300">Security</span>
              <span className="text-green-600 font-medium">Active</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-amber-700 dark:text-amber-300">Monitoring</span>
              <span className="text-green-600 font-medium">Online</span>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
