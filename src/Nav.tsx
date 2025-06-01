import { AppNavBar } from "baseui/app-nav-bar";
import type { NavItem } from "baseui/app-nav-bar";
import { useNavigate } from "react-router";

const Nav = () => {
  const navigate = useNavigate();

  const mainItems: NavItem[] = [
    { label: "Home", info: { route: "/" } },
    { label: "Login", info: { route: "/login" } },
  ];

  const handleMainItemSelect = (item: NavItem): void => {
    if (item.info?.route) {
      navigate(item.info.route);
    }
  };

  return (
    <AppNavBar
      title="AccessTravel"
      mainItems={mainItems}
      onMainItemSelect={handleMainItemSelect}
    />
  );
};

export default Nav;
