import { AppNavBar } from "baseui/app-nav-bar";

interface AuthNavProps {
  name: string;
}

const AuthNav: React.FC<AuthNavProps> = ({ name }) => {
  return (
    <AppNavBar
      title="AccessTravel"
      username={name}
      userItems={[
        {
          label: "Manage Account",
        },
        {
          label: "View Bookings",
        },
        {
          label: "Logout",
        },
      ]}
    />
  );
};
export default AuthNav;
