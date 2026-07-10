import { useState } from 'react';
import { Layout, Menu, theme } from 'antd';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  BookOutlined,
  HistoryOutlined,
  UserOutlined,
  LogoutOutlined,
} from '@ant-design/icons';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import Navbar from './Navbar';

const { Header, Sider, Content } = Layout;

export default function MainLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth() as any;
  const { isDarkMode } = useTheme();

  const {
    token: { colorBgContainer },
  } = theme.useToken();

  const elRol = user?.rol || 'estudiante';

  const menuItems = [
    {
      key: '/libros',
      icon: <BookOutlined />,
      label: 'Catálogo de Libros',
    },
    {
      key: '/prestamos',
      icon: <HistoryOutlined />,
      label: 'Mis Préstamos',
    },
    ...(elRol === 'admin' || elRol === 'bibliotecario'
      ? [{
          key: '/usuarios',
          icon: <UserOutlined />,
          label: 'Gestión de Usuarios',
        }]
      : []),
  ];

  const handleMenuClick = ({ key }: { key: string }) => {
    navigate(key);
  };

  const handleLogout = () => {
    if (logout) logout();
    navigate('/login');
  };

  return (
    <Layout style={{ height: '100vh', overflow: 'hidden' }}>
      <Sider
        trigger={null}
        collapsible
        collapsed={collapsed}
        style={{
          background: isDarkMode ? '#1f1f1f' : '#ffffff',
          borderRight: `1px solid ${isDarkMode ? '#303030' : '#f0f0f0'}`,
        }}
        width={220}
        theme={isDarkMode ? 'dark' : 'light'}
      >
        <Menu
          theme={isDarkMode ? 'dark' : 'light'}
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={handleMenuClick}
          style={{ borderRight: 'none', marginTop: 16 }}
        />

        <div style={{ position: 'absolute', bottom: 20, width: '100%', padding: '0 16px' }}>
          <Menu
            theme={isDarkMode ? 'dark' : 'light'}
            mode="inline"
            items={[
              {
                key: 'logout',
                icon: <LogoutOutlined />,
                label: 'Cerrar Sesión',
                danger: true,
                onClick: handleLogout,
              },
            ]}
            style={{ borderRight: 'none' }}
          />
        </div>
      </Sider>

      <Layout style={{ height: '100vh', overflow: 'hidden' }}>
        <Header
          style={{
            padding: 0,
            background: colorBgContainer,
            borderBottom: `1px solid ${isDarkMode ? '#303030' : '#f0f0f0'}`,
          }}
        >
          <Navbar collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />
        </Header>

        <Content
          style={{
            margin: 0,
            padding: '24px',
            background: colorBgContainer,
            overflow: 'hidden',
            height: 'calc(100vh - 64px)',
          }}
        >
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}