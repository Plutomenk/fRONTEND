import {
  Briefcase,
  Building2,
  CheckCheck,
  CheckSquare,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  FileQuestion,
  FileText,
  FolderKanban,
  Hash,
  LayoutDashboard,
  List,
  ListChecks,
  MapPin,
  Menu,
  Settings,
  Shield,
  Tag,
  Tags,
  UserCog,
  Users,
  UsersRound,
} from "lucide-react";
import React, { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { Route, Routes, useLocation, useNavigate } from "react-router-dom";
import ForgotPassword from "./components/ForgotPassword";
import { ProtectedRoute } from "./components/ProtectedRoute";
import ResetPassword from "./components/ResetPassword";
import VerifyEmail from "./components/VerifyEmail";
import { Button } from "./components/ui/button";
import { LoadingSpinner } from "./components/ui/LoadingSpinner";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "./components/ui/popover";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "./components/ui/sheet";
import { Toaster } from "./components/ui/sonner";
import { cn } from "./components/ui/utils";
import { useAuth } from "./contexts/AuthContext";
import { usePermissions } from "./contexts/PermissionsContext";
import { clearOldLocalStorageData } from "./utils/localStorage-cleanup";
import { validateRedirectUrl } from "./utils/security";
// Workforce assignment to activities integration complete
// Lazy load all route components for code splitting
const ActivityTemplatesContainer = lazy(() => import("./components/activity-templates/ActivityTemplatesContainer"));
const ApprovalFlowAssignmentDemo = lazy(() => import("./components/ApprovalFlowAssignmentDemo"));
const CategoryMaster = lazy(() => import("./components/CategoryMaster"));
const WorkLocationDetailPage = lazy(() => import("./pages/WorkLocationDetailPage"));
const CheckboxMaster = lazy(() => import("./components/CheckboxMaster"));
const ClientManagement = lazy(() => import("./components/ClientManagement"));
const Dashboard = lazy(() => import("./components/Dashboard"));
const AmDashboard = lazy(() => import("./components/AmDashboard"));
const DepartmentMaster = lazy(() => import("./components/DepartmentMaster"));
const DropdownMaster = lazy(() => import("./components/DropdownMaster"));
const Login = lazy(() => import("./components/Login"));
const MultipleChoiceMaster = lazy(() => import("./components/MultipleChoiceMaster"));
const Projects = lazy(() => import("./components/Projects"));
const RoleManagement = lazy(() => import("./components/RoleManagement"));
const SubCategoryMaster = lazy(() => import("./components/SubCategoryMaster"));
const TagMaster = lazy(() => import("./components/TagMaster"));
const Tasks = lazy(() => import("./components/Tasks"));
const ActivityReportPage = lazy(() => import("./components/ActivityReportPage"));
const ActivityApprovalPage = lazy(() => import("./pages/ActivityApprovalPage"));
const UserGroups = lazy(() => import("./components/UserGroups").then(module => ({ default: module.UserGroups })));
const UserManagement = lazy(() => import("./components/UserManagement"));
const UserProfile = lazy(() => import("./components/UserProfile"));
const UserTypeMaster = lazy(() => import("./components/UserTypeMaster"));
const WorkLocation = lazy(() => import("./components/WorkLocation"));
const NotificationBell = lazy(() => import("./components/NotificationBell"));
// Import migration functions for browser console access
const QuestionFormatMaster = lazy(() => import("./components/QuestionFormatMaster"));

type SubMenuItem = {
  id: string;
  label: string;
  icon: React.ReactNode;
  component?: React.ReactNode;
};

type MenuItem = {
  id: string;
  label: string;
  icon: React.ReactNode;
  component?: React.ReactNode;
  submenu?: SubMenuItem[];
};

// Main App Content Component
function AppContent() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated, isLoading, login, logout } = useAuth();
  const { canViewModule, isLoading: permissionsLoading } = usePermissions();

  // Initialize activeView from localStorage or default to "dashboard"
  const [activeView, setActiveView] = useState(() => {
    const savedView = localStorage.getItem("stl_activeView");
    // Only restore if it's a valid menu item, otherwise default to "dashboard"
    return savedView || "dashboard";
  });
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<string[]>(["settings"]);
  const [hoveredMenu, setHoveredMenu] = useState<string | null>(null);
  const [isPWA, setIsPWA] = useState(false);

  // Get current view from URL pathname
  const currentPath = location.pathname;
  const currentView = currentPath === "/" ? "dashboard" : currentPath.slice(1);

  // Clean up old localStorage data once
  useEffect(() => {
    clearOldLocalStorageData();
  }, []);

  // Save current view to localStorage
  useEffect(() => {
    localStorage.setItem("stl_activeView", currentView);
  }, [currentView]);

  // Handle navigation changes on auth state transitions (preserve intended route)
  // Wait for auth check to complete before redirecting to prevent flash of wrong page
  useEffect(() => {
    // Don't redirect while auth is still being checked
    if (isLoading) {
      return;
    }

    if (isAuthenticated) {
      const pending = sessionStorage.getItem("stl_post_login_redirect");
      if (pending) {
        sessionStorage.removeItem("stl_post_login_redirect");
        // Validate redirect URL immediately to prevent open redirect attacks
        // Only allow relative paths from our application
        const validatedUrl = validateRedirectUrl(
          pending,
          ["/dashboard", "/am-dashboard", "/", "/login", "/forgot-password", "/reset-password", "/verify-email", "/projects", "/tasks", "/templates", "/users", "/user-groups", "/roles", "/clients", "/dropdown", "/multiple-choice", "/checkbox", "/category", "/sub-category", "/department", "/user-type", "/tags", "/question-format", "/work-locations"],
          "/dashboard"
        );
        // Ensure we never navigate to an external URL
        if (validatedUrl && validatedUrl.startsWith('/')) {
          navigate(validatedUrl, { replace: true });
        } else {
          navigate("/dashboard", { replace: true });
        }
      } else if (location.pathname === "/login") {
        navigate("/dashboard", { replace: true });
      }
    } else {
      // Allow access to login, forgot-password, reset-password, and verify-email pages without redirect
      const publicRoutes = ["/login", "/forgot-password", "/reset-password"];
      const isPublicRoute = publicRoutes.includes(location.pathname) || location.pathname.startsWith("/verify-email/");
      if (!isPublicRoute) {
        const target = location.pathname + (location.search || "");
        sessionStorage.setItem("stl_post_login_redirect", target);
        navigate("/login", { replace: true });
      }
    }
  }, [isAuthenticated, isLoading, location.pathname, navigate]);

  // Close profile sheet when authentication state changes
  useEffect(() => {
    setProfileOpen(false);
  }, [isAuthenticated]);

  // Keep activeView in sync with current route
  useEffect(() => {
    setActiveView(currentView);
  }, [currentView]);

  // Auto-expand parent menu on mobile when submenu item is active
  useEffect(() => {
    // Find which parent menu contains the active submenu item
    for (const item of menuItems) {
      if (item.submenu) {
        const hasActiveSubmenu = item.submenu.some(
          (subItem) => activeView === subItem.id
        );
        if (hasActiveSubmenu && !expandedGroups.includes(item.id)) {
          setExpandedGroups((prev) => [...prev, item.id]);
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeView, expandedGroups]);

  // Detect if app is running as PWA
  useEffect(() => {
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as any).standalone ||
      document.referrer.includes("android-app://");
    setIsPWA(isStandalone);
  }, []);

  // Register service worker for Firebase messaging
  useEffect(() => {
    if ("serviceWorker" in navigator && !isPWA) {
      navigator.serviceWorker
        .register("/firebase-messaging-sw.js")
        .then((registration) => {
          console.log("Service Worker registered successfully:", registration);

          // Pass Firebase config to service worker
          const firebaseConfig = {
            apiKey: import.meta.env.VITE_FIREBASE_WEB_API_KEY,
            authDomain: `${import.meta.env.VITE_FIREBASE_PROJECT_ID}.firebaseapp.com`,
            projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
            storageBucket: `${import.meta.env.VITE_FIREBASE_PROJECT_ID}.appspot.com`,
            messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
            appId: import.meta.env.VITE_FIREBASE_APP_ID,
          };

          // Set config on service worker
          if (registration.active) {
            registration.active.postMessage({
              type: "FIREBASE_CONFIG",
              config: firebaseConfig,
            });
          }
        })
        .catch((error) => {
          console.error("Service Worker registration failed:", error);
        });
    }
  }, [isPWA]);

  // Note: Old data version check removed - no longer needed with API-only approach

  // Get permissions (already declared above on line 99)

  // Base menu items - will be filtered based on permissions
  const baseMenuItems: MenuItem[] = [
    {
      id: "dashboard",
      label: "Dashboard",
      icon: <LayoutDashboard className="size-5" />,
    },
    {
      id: "am-dashboard",
      label: "AM Dashboard",
      icon: <LayoutDashboard className="size-5" />,
    },
    {
      id: "projects",
      label: "Projects",
      icon: <FolderKanban className="size-5" />,
    },
    {
      id: "work-locations",
      label: "Work Locations",
      icon: <MapPin className="size-5" />,
    },
    {
      id: "tasks",
      label: "Activities",
      icon: <CheckCheck className="size-5" />,
    },
    {
      id: "templates",
      label: "Templates",
      icon: <FileText className="size-5" />,
    },
    {
      id: "users",
      label: "Users",
      icon: <Users className="size-5" />,
    },
    {
      id: "user-groups",
      label: "User Groups",
      icon: <UsersRound className="size-5" />,
    },
    {
      id: "settings",
      label: "Settings",
      icon: <Settings className="size-5" />,
      submenu: [
        {
          id: "roles",
          label: "Roles & Permissions",
          icon: <Shield className="size-5" />,
        },
        {
          id: "clients",
          label: "Customer Management",
          icon: <Building2 className="size-5" />,
        },
        {
          id: "dropdown",
          label: "Dropdown",
          icon: <List className="size-5" />,
        },
        {
          id: "multiple-choice",
          label: "Multiple-Choice",
          icon: <ListChecks className="size-5" />,
        },
        {
          id: "checkbox",
          label: "Checkbox",
          icon: <CheckSquare className="size-5" />,
        },
        {
          id: "category",
          label: "Category",
          icon: <Tag className="size-5" />,
        },
        {
          id: "sub-category",
          label: "Sub Category",
          icon: <Tags className="size-5" />,
        },
        {
          id: "department",
          label: "Department",
          icon: <Briefcase className="size-5" />,
        },
        {
          id: "user-type",
          label: "User Type",
          icon: <UserCog className="size-5" />,
        },
        {
          id: "tags",
          label: "Tags",
          icon: <Hash className="size-5" />,
        },
        {
          id: "question-format",
          label: "Question Format",
          icon: <FileQuestion className="size-5" />,
        },
      ],
    },
  ];

  // Filter menu items based on permissions
  const menuItems: MenuItem[] = useMemo(() => {
    if (permissionsLoading || !isAuthenticated) {
      return baseMenuItems; // Show all items while loading or not authenticated
    }

    return baseMenuItems
      .map((item) => {
        // Filter items without submenu
        if (!item.submenu) {
          return canViewModule(item.id) ? item : null;
        }

        // Filter submenu items
        const filteredSubmenu = item.submenu.filter((subItem) =>
          canViewModule(subItem.id)
        );

        // Only include parent item if it has at least one visible submenu item
        if (filteredSubmenu.length === 0) {
          return null;
        }

        return {
          ...item,
          submenu: filteredSubmenu,
        };
      })
      .filter((item): item is MenuItem => item !== null);
  }, [baseMenuItems, canViewModule, permissionsLoading, isAuthenticated]);


  const toggleGroup = (groupId: string) => {
    setExpandedGroups((prev) =>
      prev.includes(groupId)
        ? prev.filter((id) => id !== groupId)
        : [...prev, groupId]
    );
  };

  // Check if a parent menu has an active submenu item
  const isParentMenuActive = (item: MenuItem): boolean => {
    if (!item.submenu) return false;
    return item.submenu.some((subItem) => activeView === subItem.id);
  };

  const SidebarContent = ({ mobile = false }: { mobile?: boolean }) => (
    <>
      {/* Navigation Menu */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {menuItems.map((item) => (
          <div key={item.id}>
            {/* Items with submenu - use Popover on desktop, expand/collapse on mobile */}
            {item.submenu ? (
              mobile ? (
                // Mobile: Traditional expand/collapse
                <>
                  <button
                    onClick={() => toggleGroup(item.id)}
                    className={cn(
                      "w-full flex items-center gap-2 px-3 py-2 rounded-lg transition-colors",
                      isParentMenuActive(item)
                        ? "bg-primary-purple text-white"
                        : "text-slate-300 hover:bg-slate-800 hover:text-white"
                    )}
                  >
                    {item.icon}
                    <span className="text-sm font-medium flex-1 text-left">
                      {item.label}
                    </span>
                    {expandedGroups.includes(item.id) ? (
                      <ChevronUp className="size-3.5" />
                    ) : (
                      <ChevronDown className="size-3.5" />
                    )}
                  </button>
                  {/* Submenu Items - Mobile */}
                  {expandedGroups.includes(item.id) && (
                    <div className="ml-3 mt-0.5 space-y-0.5">
                      {item.submenu.map((subItem) => (
                        <button
                          key={subItem.id}
                          onClick={() => {
                            try {
                              navigate(`/${subItem.id}`);
                            } catch (error) {
                              setActiveView(subItem.id);
                            }
                            setMobileMenuOpen(false);
                          }}
                          className={cn(
                            "w-full flex items-center gap-2 px-3 py-1.5 rounded-lg transition-colors text-xs",
                            activeView === subItem.id
                              ? "bg-primary-purple text-white"
                              : "text-slate-300 hover:bg-slate-800 hover:text-white"
                          )}
                        >
                          {subItem.icon}
                          <span className="font-medium">{subItem.label}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                // Desktop: Hover popover
                <Popover
                  open={hoveredMenu === item.id}
                  onOpenChange={(open) => {
                    if (!open) setHoveredMenu(null);
                  }}
                >
                  <PopoverTrigger asChild>
                    <button
                      onMouseEnter={() => setHoveredMenu(item.id)}
                      onMouseLeave={() => {
                        // Small delay to allow moving to popover
                        setTimeout(() => {
                          if (hoveredMenu === item.id) {
                            const popover = document.querySelector(
                              "[data-radix-popper-content-wrapper]"
                            );
                            if (!popover?.matches(":hover")) {
                              setHoveredMenu(null);
                            }
                          }
                        }, 100);
                      }}
                      className={cn(
                        "w-full flex items-center gap-2 px-3 py-2 rounded-lg transition-colors",
                        isParentMenuActive(item)
                          ? "bg-primary-purple text-white"
                          : "text-slate-300 hover:bg-slate-800 hover:text-white",
                        !sidebarOpen && "justify-center"
                      )}
                      title={!sidebarOpen ? item.label : undefined}
                    >
                      {item.icon}
                      {sidebarOpen && (
                        <>
                          <span className="text-sm font-medium flex-1 text-left">
                            {item.label}
                          </span>
                          <ChevronRight className="size-3.5" />
                        </>
                      )}
                    </button>
                  </PopoverTrigger>
                  <PopoverContent
                    side={sidebarOpen ? "right" : "right"}
                    align="start"
                    className="w-56 p-1 bg-slate-800 border-slate-700"
                    onMouseEnter={() => setHoveredMenu(item.id)}
                    onMouseLeave={() => setHoveredMenu(null)}
                  >
                    <div className="space-y-0.5">
                      {item.submenu.map((subItem) => (
                        <button
                          key={subItem.id}
                          onClick={() => {
                            try {
                              navigate(`/${subItem.id}`);
                            } catch (error) {
                              setActiveView(subItem.id);
                            }
                            setHoveredMenu(null);
                          }}
                          className={cn(
                            "w-full flex items-center gap-2 px-3 py-1.5 rounded-lg transition-colors text-xs",
                            activeView === subItem.id
                              ? "bg-primary-purple text-white"
                              : "text-slate-300 hover:bg-slate-700 hover:text-white"
                          )}
                        >
                          {subItem.icon}
                          <span className="font-medium">{subItem.label}</span>
                        </button>
                      ))}
                    </div>
                  </PopoverContent>
                </Popover>
              )
            ) : (
              // Regular menu items without submenu
              <button
                onClick={() => {
                  try {
                    navigate(`/${item.id}`);
                  } catch (error) {
                    setActiveView(item.id);
                  }
                  if (mobile) setMobileMenuOpen(false);
                }}
                className={cn(
                  "w-full flex items-center gap-2 px-3 py-2 rounded-lg transition-colors",
                  activeView === item.id
                    ? "bg-primary-purple text-white"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white",
                  !sidebarOpen && !mobile && "justify-center"
                )}
                title={!sidebarOpen && !mobile ? item.label : undefined}
              >
                {item.icon}
                {(sidebarOpen || mobile) && (
                  <span className="text-sm font-medium flex-1 text-left">
                    {item.label}
                  </span>
                )}
              </button>
            )}
          </div>
        ))}
      </nav>

      {/* Sidebar Footer - User Profile */}
      <div className="p-2 border-t border-slate-800 space-y-2">
        <button
          onClick={() => {
            setProfileOpen(true);
            if (mobile) setMobileMenuOpen(false);
          }}
          className={cn(
            "w-full rounded-lg transition-colors hover:bg-slate-800",
            sidebarOpen || mobile ? "p-1.5" : "p-0"
          )}
        >
          {sidebarOpen || mobile ? (
            <div className="flex items-center gap-2">
              <div className="size-7 rounded-full bg-primary-purple flex items-center justify-center text-xs flex-shrink-0">
                {user?.avatar || "U"}
              </div>
              <div className="flex-1 min-w-0 text-left">
                <p className="text-xs font-medium truncate">
                  {user?.name || "User"}
                </p>
                <p className="text-xs text-slate-400 truncate">
                  {user?.role?.name || "No Role"}
                </p>
              </div>
            </div>
          ) : (
            <div className="size-8 rounded-full bg-primary-purple flex items-center justify-center text-xs mx-auto">
              {user?.avatar || "U"}
            </div>
          )}
        </button>
      </div>
    </>
  );

  // Show loading state only when not on login route to avoid unmounting the login form
  if (isLoading && location.pathname !== "/login") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Show login page if not authenticated
  if (!isAuthenticated) {
    return (
      <Routes>
        <Route
          path="/login"
          element={
            <>
              <Login
                onLogin={(email: string, password: string) =>
                  login({ email, password })
                }
              />
              <Toaster closeButton />
            </>
          }
        />
        <Route
          path="/forgot-password"
          element={
            <>
              <ForgotPassword />
              <Toaster closeButton />
            </>
          }
        />
        <Route
          path="/reset-password"
          element={
            <>
              <ResetPassword />
              <Toaster closeButton />
            </>
          }
        />
        <Route
          path="/verify-email/:token"
          element={
            <>
              <VerifyEmail />
              <Toaster closeButton />
            </>
          }
        />
        <Route
          path="*"
          element={
            <>
              <Login
                onLogin={(email: string, password: string) =>
                  login({ email, password })
                }
              />
              <Toaster closeButton />
            </>
          }
        />
      </Routes>
    );
  }

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-slate-50">
      {/* Main Content Area */}
      <div className="flex flex-1 overflow-hidden">
        {/* Admin Panel with Sidebar */}
        <>
          {/* Desktop Sidebar */}
          <aside
            className={cn(
              "hidden md:flex bg-slate-900 text-white transition-all duration-300 ease-in-out flex-col",
              sidebarOpen ? "w-64" : "w-20"
            )}
          >
            {/* Sidebar Header */}
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              {sidebarOpen ? (
                <>
                  <div className="flex items-center gap-3">
                    <img
                      src="/images/Invenia Logo icon.png"
                      alt="Invenia"
                      className="size-10 rounded-lg object-contain bg-white/10 p-1"
                    />
                    <div>
                      <h2 className="font-semibold text-lg">Invenia - SNL</h2>
                      <p className="text-xs text-slate-400">Field App</p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setSidebarOpen(false)}
                    className="text-slate-400 hover:text-white hover:bg-slate-800"
                  >
                    <ChevronLeft className="size-5" />
                  </Button>
                </>
              ) : (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setSidebarOpen(true)}
                  className="text-slate-400 hover:text-white hover:bg-slate-800 mx-auto"
                >
                  <Menu className="size-5" />
                </Button>
              )}
            </div>

            <SidebarContent />
          </aside>

          {/* Mobile Menu Sheet */}
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetContent
              side="left"
              className="w-64 p-0 bg-slate-900 text-white border-slate-800"
            >
              <SheetHeader className="p-4 border-b border-slate-800">
                <div className="flex items-center gap-3">
                  <img
                    src="/images/Invenia Logo icon.png"
                    alt="Invenia"
                    className="size-10 rounded-lg object-contain bg-white/10 p-1"
                  />
                  <div>
                    <SheetTitle className="text-white text-lg">STL</SheetTitle>
                    <SheetDescription className="text-xs text-slate-400">
                      Field App
                    </SheetDescription>
                  </div>
                </div>
              </SheetHeader>
              <div className="flex flex-col h-[calc(100%-5rem)]">
                <SidebarContent mobile />
              </div>
            </SheetContent>
          </Sheet>

          {/* Main Content for Admin */}
          <main className="flex-1 overflow-auto flex flex-col">
            {/* Mobile Header */}
            <div className="md:hidden bg-white border-b border-slate-200 px-4 py-3 sticky top-0 z-40">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setMobileMenuOpen(true)}
                    className="text-slate-600"
                  >
                    <Menu className="size-5" />
                  </Button>
                  <div className="flex items-center gap-2">
                    <img
                      src="/images/Invenia Logo icon.png"
                      alt="Invenia"
                      className="size-8 rounded-lg object-contain bg-primary-purple/10 p-1"
                    />
                    <h1 className="font-semibold text-slate-900">STL</h1>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Suspense fallback={<div className="h-9 w-9" />}>
                    <NotificationBell isMobile variantStyle="light" />
                  </Suspense>
                  <div className="size-8 rounded-full bg-slate-900 text-white flex items-center justify-center text-xs">
                    {user?.avatar || "U"}
                  </div>
                </div>
              </div>
            </div>

            {/* Admin Content */}
            <div className="flex-1">
              <Suspense fallback={<LoadingSpinner />}>
                <Routes>
                  <Route
                    path="/"
                    element={
                      <ProtectedRoute moduleId="dashboard">
                        <Dashboard />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/dashboard"
                    element={
                      <ProtectedRoute moduleId="dashboard">
                        <Dashboard />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/am-dashboard"
                    element={
                      <ProtectedRoute moduleId="am-dashboard">
                        <AmDashboard />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/projects"
                    element={
                      <ProtectedRoute moduleId="projects">
                        <Projects />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/work-locations/:id"
                    element={
                      <ProtectedRoute moduleId="work-locations">
                        <WorkLocationDetailPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/work-locations"
                    element={
                      <ProtectedRoute moduleId="work-locations">
                        <WorkLocation />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/tasks"
                    element={
                      <ProtectedRoute moduleId="tasks">
                        <Tasks />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/tasks/report/:reportId"
                    element={
                      <ProtectedRoute moduleId="tasks">
                        <ActivityReportPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/activity-approval/:activityId"
                    element={
                      <ProtectedRoute moduleId="tasks">
                        <ActivityApprovalPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/templates"
                    element={
                      <ProtectedRoute moduleId="templates">
                        <ActivityTemplatesContainer />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/users"
                    element={
                      <ProtectedRoute moduleId="users">
                        <UserManagement />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/user-groups"
                    element={
                      <ProtectedRoute moduleId="user-groups">
                        <UserGroups />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/approval-flow-demo"
                    element={<ApprovalFlowAssignmentDemo />}
                  />
                  <Route
                    path="/roles"
                    element={
                      <ProtectedRoute moduleId="roles">
                        <RoleManagement />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/clients"
                    element={
                      <ProtectedRoute moduleId="clients">
                        <ClientManagement />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/dropdown"
                    element={
                      <ProtectedRoute moduleId="dropdown">
                        <DropdownMaster />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/multiple-choice"
                    element={
                      <ProtectedRoute moduleId="multiple-choice">
                        <MultipleChoiceMaster />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/checkbox"
                    element={
                      <ProtectedRoute moduleId="checkbox">
                        <CheckboxMaster />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/category"
                    element={
                      <ProtectedRoute moduleId="category">
                        <CategoryMaster />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/sub-category"
                    element={
                      <ProtectedRoute moduleId="sub-category">
                        <SubCategoryMaster />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/department"
                    element={
                      <ProtectedRoute moduleId="department">
                        <DepartmentMaster />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/user-type"
                    element={
                      <ProtectedRoute moduleId="user-type">
                        <UserTypeMaster />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/tags"
                    element={
                      <ProtectedRoute moduleId="tags">
                        <TagMaster />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/question-format"
                    element={
                      <ProtectedRoute moduleId="question-format">
                        <QuestionFormatMaster />
                      </ProtectedRoute>
                    }
                  />
                  <Route path="/login" element={<Dashboard />} />
                </Routes>
              </Suspense>
            </div>
          </main>
        </>

        {/* User Profile Sheet - Only show in admin mode */}
        <Sheet open={profileOpen} onOpenChange={setProfileOpen}>
          <SheetContent
            className="sm:max-w-2xl p-0 overflow-hidden"
            showCloseButton={false}
          >
            <SheetHeader className="sr-only">
              <SheetTitle>User Profile</SheetTitle>
              <SheetDescription>
                Manage your account settings and profile information
              </SheetDescription>
            </SheetHeader>
            <Suspense fallback={<LoadingSpinner />}>
              <UserProfile
                currentUser={undefined}
                onClose={() => setProfileOpen(false)}
                onLogout={logout}
              />
            </Suspense>
          </SheetContent>
        </Sheet>

        {/* Toast Notifications */}
        <Toaster position="top-right" closeButton />
      </div>
    </div>
  );
}

// Main App Component with AuthProvider
export default function App() {
  return <AppContent />;
}
