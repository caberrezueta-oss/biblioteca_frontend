import { Button, Avatar, Dropdown, Space } from 'antd';
import { MenuUnfoldOutlined, MenuFoldOutlined, UserOutlined, LogoutOutlined, SettingOutlined, SunOutlined, MoonOutlined } from '@ant-design/icons';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import type { MenuProps } from 'antd';

interface NavbarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export default function Navbar({ collapsed, onToggle }: NavbarProps) {
  const { user, logout } = useAuth() as any;
  const { isDarkMode, toggleTheme } = useTheme();

  const elRol = user?.rol || 'estudiante';
  const nombreUsuario = user?.username || user?.name || 'Usuario';
  const iniciales = nombreUsuario
    .split(' ')
    .map((n: string) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const handleLogout = () => {
    if (logout) logout();
  };

  const userMenuItems: MenuProps['items'] = [
    {
      key: 'perfil',
      icon: <UserOutlined />,
      label: 'Mi Perfil',
    },
    {
      key: 'configuracion',
      icon: <SettingOutlined />,
      label: 'Configuración',
    },
    {
      type: 'divider',
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: 'Cerrar Sesión',
      danger: true,
      onClick: handleLogout,
    },
  ];

  return (
    <div style={{ 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'space-between', 
      width: '100%', 
      padding: '0 24px',
      height: 64,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <Button
          type="text"
          icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
          onClick={onToggle}
          style={{ fontSize: 16, width: 64, height: 64 }}
        />
        <span style={{ fontWeight: 'bold', fontSize: 18 }}>
          📚 Biblioteca
        </span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <Button
          shape="circle"
          icon={isDarkMode ? <SunOutlined style={{ color: '#ffc107' }} /> : <MoonOutlined />}
          onClick={toggleTheme}
          style={{ border: 'none' }}
        />

        <Dropdown menu={{ items: userMenuItems }} placement="bottomRight" arrow>
          <Space style={{ cursor: 'pointer', padding: '4px 8px' }}>
            <Avatar size="small" style={{ backgroundColor: '#1677ff' }}>
              {iniciales || 'U'}
            </Avatar>
            <span style={{ color: isDarkMode ? '#fff' : '#333', fontSize: 14 }}>
              {nombreUsuario}
            </span>
            <span style={{ color: isDarkMode ? '#aaa' : '#888', fontSize: 12 }}>
              ({elRol.toUpperCase()})
            </span>
          </Space>
        </Dropdown>
      </div>
    </div>
  );
}