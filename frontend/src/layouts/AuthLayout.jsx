
import { Outlet } from 'react-router-dom';

function AuthLayout() {
  return (
    <div className="auth-layout-root">
      <Outlet />
    </div>
  );
}

export default AuthLayout;
