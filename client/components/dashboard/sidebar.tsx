import { ChevronDown } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { SidebarToggleButton } from "@/components/dashboard/sidebar-toggle-button";
import {
  isRouteActive,
  populatedNavGroups,
  routesInGroup,
  type RouteDef,
} from "@/routes/manifest";
import computisLogo from "@/assets/computis-logo.png";

/**
 * Navigation is derived from `routes/manifest.ts` and active state from the
 * current location. Previously three hardcoded arrays lived here and active
 * state arrived as an `activeItem` string prop from every page, so a renamed
 * label silently broke highlighting and routes could exist with no nav entry.
 */

function NavLink({ route }: { route: RouteDef }) {
  const { pathname } = useLocation();
  const isActive = isRouteActive(route, pathname);

  return (
    <SidebarMenuItem key={route.path}>
      <SidebarMenuButton
        asChild
        isActive={isActive}
        tooltip={route.title}
        className={
          isActive
            ? "bg-sidebar-accent text-white"
            : "text-sidebar-muted hover:bg-sidebar-accent hover:text-white"
        }
      >
        <Link to={route.path} aria-current={isActive ? "page" : undefined}>
          <route.icon className="h-5 w-5" aria-hidden="true" />
          <span className="font-semibold text-sm">{route.title}</span>
        </Link>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}

export function DashboardSidebar() {
  return (
    <Sidebar className="bg-sidebar border-r border-sidebar" collapsible="icon">
      <SidebarHeader className="p-3 bg-sidebar border-sidebar group-data-[collapsible=icon]:p-1.5">
        <div className="flex items-center justify-between gap-2 group-data-[collapsible=icon]:justify-center">
          <div className="flex items-center overflow-hidden transition-all duration-200 group-data-[collapsible=icon]:w-0 group-data-[collapsible=icon]:opacity-0">
            <img
              src={computisLogo}
              alt="Computis"
              className="h-[34px] w-auto"
              width={182}
              height={40}
            />
          </div>
          <SidebarToggleButton />
        </div>
      </SidebarHeader>

      <SidebarContent
        className="px-4 bg-sidebar text-sidebar-foreground border-sidebar group-data-[collapsible=icon]:px-2"
        aria-label="Main"
      >
        {populatedNavGroups().map((group) => {
          const routes = routesInGroup(group.id);

          if (!group.collapsible) {
            return (
              <SidebarGroup key={group.id}>
                <SidebarGroupContent>
                  <SidebarMenu>
                    {routes.map((route) => (
                      <NavLink key={route.path} route={route} />
                    ))}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            );
          }

          return (
            <SidebarGroup key={group.id}>
              <Collapsible defaultOpen className="group/collapsible">
                <SidebarGroupLabel asChild>
                  <CollapsibleTrigger className="flex w-full items-center justify-between text-sidebar-muted hover:text-white font-semibold text-sm">
                    {group.label}
                    <ChevronDown
                      className="h-4 w-4 transition-transform group-data-[state=open]/collapsible:rotate-180"
                      aria-hidden="true"
                    />
                  </CollapsibleTrigger>
                </SidebarGroupLabel>
                <CollapsibleContent>
                  <SidebarGroupContent>
                    <SidebarMenu>
                      {routes.map((route) => (
                        <NavLink key={route.path} route={route} />
                      ))}
                    </SidebarMenu>
                  </SidebarGroupContent>
                </CollapsibleContent>
              </Collapsible>
            </SidebarGroup>
          );
        })}
      </SidebarContent>
    </Sidebar>
  );
}
